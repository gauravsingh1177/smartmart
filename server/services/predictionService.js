import Product from "../models/Product.js";
import InventoryBatch from "../models/InventoryBatch.js";
import Sale from "../models/Sale.js";
import PredictionResult from "../models/PredictionResult.js";
import PurchaseHistory from "../models/PurchaseHistory.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const CATEGORY_DAILY_SALES_DEFAULTS = {
  fruits: 10,
  dairy: 12,
  meat: 8,
  breakfast: 5,
  snacks: 7,
  beverages: 6,
  frozen: 4,
  staples: 3,
  household: 2,
  personal: 2,
  laundry: 2,
  baby: 2,
  home: 1,
  toys: 1,
  electronics: 1,
  mobiles: 1,
  beauty: 2,
  fashion: 1,
  cafe: 5,
};
const VERBOSE_PREDICTION_LOGS = process.env.VERBOSE_PREDICTION_LOGS === "1";

function startOfDay(value = new Date()) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfDay(value = new Date()) {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function addDays(value, days) {
  return new Date(startOfDay(value).getTime() + days * DAY_MS);
}

function daysBetween(today, expiryDate) {
  return Math.floor((startOfDay(expiryDate).getTime() - startOfDay(today).getTime()) / DAY_MS);
}

function buildSku(product) {
  return product.skuId || `SKU-${String(product.id).padStart(5, "0")}`;
}

function buildBatchId(product) {
  return `BATCH-${buildSku(product)}-001`;
}

function wasteProbability({ predictedSalesTillExpiry, stockQuantity, daysLeft }) {
  if (stockQuantity <= 0) return 0;
  const shortageRatio = Math.max(0, stockQuantity - predictedSalesTillExpiry) / stockQuantity;
  const timePressure = daysLeft <= 0 ? 1 : Math.min(1, 14 / Math.max(daysLeft, 1));
  return Math.min(100, Math.round((shortageRatio * 0.7 + timePressure * 0.3) * 100));
}

function fallbackDailySalesForProduct(product = {}) {
  const explicit = Number(product.dailySalesAvg || 0);
  if (explicit > 0) return explicit;
  if (product.isPerishable) {
    return CATEGORY_DAILY_SALES_DEFAULTS[product.cat] || 8;
  }
  return CATEGORY_DAILY_SALES_DEFAULTS[product.cat] || 2;
}

function linearRegressionDemand(history = []) {
  if (history.length < 3) {
    return { predictedDailyDemand: null, modelUsed: "7_day_average" };
  }

  const prepared = history.map((item, index) => ({
    x: index + 1,
    y: item.quantity,
  }));
  const n = prepared.length;
  const sumX = prepared.reduce((sum, point) => sum + point.x, 0);
  const sumY = prepared.reduce((sum, point) => sum + point.y, 0);
  const sumXY = prepared.reduce((sum, point) => sum + point.x * point.y, 0);
  const sumXX = prepared.reduce((sum, point) => sum + point.x * point.x, 0);
  const denominator = n * sumXX - sumX * sumX;

  if (denominator === 0) {
    return { predictedDailyDemand: null, modelUsed: "7_day_average" };
  }

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;
  const nextValue = Math.max(0, intercept + slope * (n + 1));
  return {
    predictedDailyDemand: Number(nextValue.toFixed(2)),
    modelUsed: "linear_regression",
  };
}

function determineRisk(predictedSalesTillExpiry, stockQuantity) {
  if (predictedSalesTillExpiry >= stockQuantity) {
    return "LOW";
  }
  if (predictedSalesTillExpiry >= stockQuantity * 0.5) {
    return "MEDIUM";
  }
  return "HIGH";
}

function actionForRisk(riskLevel) {
  if (riskLevel === "LOW") return "No action";
  if (riskLevel === "MEDIUM") {
    return "Increase visibility / mild discount (10-20%)";
  }
  return "Apply heavy discount (30-50%) or bundle or remove stock";
}

function urgencyForRisk(riskLevel, daysLeft) {
  if (riskLevel === "HIGH" || daysLeft <= 2) return "critical";
  if (riskLevel === "MEDIUM" || daysLeft <= 7) return "attention";
  return "stable";
}

export async function ensureProductSkus() {
  const products = await Product.find().select("_id id skuId");
  const ops = products
    .filter((product) => !product.skuId)
    .map((product) => ({
      updateOne: {
        filter: { _id: product._id },
        update: { $set: { skuId: buildSku(product) } },
      },
    }));

  if (ops.length) {
    await Product.bulkWrite(ops);
  }
}

export async function ensureInventoryBatches() {
  await ensureProductSkus();
  const products = await Product.find().lean();
  const ops = [];

  for (const product of products) {
    const existingCount = await InventoryBatch.countDocuments({ product_id: product._id });
    if (existingCount > 0) continue;

    const expiryDays = Number(product.expiryInDays ?? (product.isPerishable ? 7 : 180));
    const manufactureDate = addDays(new Date(), -Math.min(30, Math.max(2, Math.floor(expiryDays / 3))));
    const expiryDate = addDays(new Date(), Math.max(1, expiryDays));
    ops.push({
      insertOne: {
        document: {
          product_id: product._id,
          sku_id: buildSku(product),
          batch_id: buildBatchId(product),
          manufacturing_date: manufactureDate,
          expiry_date: expiryDate,
          stock_quantity: Math.max(0, product.stock ?? 0),
          price: product.price,
          source: "catalog_sync",
          created_at: new Date(),
        },
      },
    });
  }

  if (ops.length) {
    await InventoryBatch.bulkWrite(ops);
  }
}

export async function syncBatchStockWithCatalog(productId, stockQuantity) {
  const batches = await InventoryBatch.find({ product_id: productId }).sort({ expiry_date: 1 });
  if (!batches.length) return;

  const totalBatchStock = batches.reduce((sum, batch) => sum + (batch.stock_quantity || 0), 0);
  const delta = Number(stockQuantity) - totalBatchStock;
  if (delta === 0) return;

  const firstBatch = batches[0];
  await InventoryBatch.updateOne(
    { _id: firstBatch._id },
    { $inc: { stock_quantity: delta } }
  );
}

export async function recordSaleForProduct({ product, quantity, orderId, date = new Date() }) {
  const normalizedDate = startOfDay(date);
  const skuId = buildSku(product);
  await Sale.create({
    product_id: product._id,
    sku_id: skuId,
    date: normalizedDate,
    quantity_sold: quantity,
    source_order_id: orderId || null,
  });
}

export async function fulfillInventoryBatches(product, quantity) {
  await ensureInventoryBatches();
  const batches = await InventoryBatch.find({
    product_id: product._id,
    stock_quantity: { $gt: 0 },
  }).sort({ expiry_date: 1, manufacturing_date: 1 });

  let remaining = Number(quantity);
  for (const batch of batches) {
    if (remaining <= 0) break;
    const deducted = Math.min(batch.stock_quantity, remaining);
    batch.stock_quantity -= deducted;
    remaining -= deducted;
    await batch.save();
  }

  if (remaining > 0) {
    throw new Error(`Not enough batch stock for ${product.name}. Remaining shortage: ${remaining}`);
  }
}

async function backfillSalesFromPurchaseHistory() {
  const saleCount = await Sale.countDocuments();
  if (saleCount > 0) return;

  const orders = await PurchaseHistory.find({ status: "completed" }).sort({ createdAt: 1 }).lean();
  if (!orders.length) return;

  const productMap = new Map(
    (await Product.find().select("_id id skuId").lean()).map((product) => [product.id, product])
  );

  const ops = [];
  for (const order of orders) {
    for (const line of order.products || []) {
      const product = productMap.get(line.productId);
      if (!product) continue;
      ops.push({
        insertOne: {
          document: {
            product_id: product._id,
            sku_id: buildSku(product),
            date: startOfDay(order.createdAt || new Date()),
            quantity_sold: line.quantity || 0,
            source_order_id: order._id,
          },
        },
      });
    }
  }

  if (ops.length) {
    await Sale.bulkWrite(ops);
  }
}

async function buildSalesHistoryMap(days = 14) {
  await backfillSalesFromPurchaseHistory();
  const fromDate = addDays(new Date(), -(days - 1));
  const rows = await Sale.aggregate([
    {
      $match: {
        date: {
          $gte: startOfDay(fromDate),
          $lte: endOfDay(new Date()),
        },
      },
    },
    {
      $group: {
        _id: {
          sku_id: "$sku_id",
          date: "$date",
        },
        quantity: { $sum: "$quantity_sold" },
      },
    },
    { $sort: { "_id.date": 1 } },
  ]);

  const map = new Map();
  for (const row of rows) {
    const skuId = row._id.sku_id;
    if (!map.has(skuId)) {
      map.set(skuId, []);
    }
    map.get(skuId).push({
      date: row._id.date,
      quantity: row.quantity,
    });
  }
  return map;
}

function getLast7DayAverage(history = []) {
  const cutoff = startOfDay(addDays(new Date(), -6)).getTime();
  const total = history
    .filter((item) => startOfDay(item.date).getTime() >= cutoff)
    .reduce((sum, item) => sum + item.quantity, 0);
  return Number((total / 7).toFixed(2));
}

function getForecastedDailyDemand(history = [], fallbackDailySales = 0) {
  const avgDailySales = Math.max(getLast7DayAverage(history), Number(fallbackDailySales || 0));
  const regression = linearRegressionDemand(history);
  const predictedDailyDemand = regression.predictedDailyDemand == null
    ? avgDailySales
    : Number(((avgDailySales * 0.6) + (regression.predictedDailyDemand * 0.4)).toFixed(2));

  return {
    avgDailySales,
    predictedDailyDemand,
    modelUsed: regression.predictedDailyDemand == null ? "7_day_average" : "hybrid_linear_regression",
  };
}

function summarizePredictions(predictions) {
  const summary = {
    total_batches: predictions.length,
    low_risk: predictions.filter((item) => item.risk_level === "LOW").length,
    medium_risk: predictions.filter((item) => item.risk_level === "MEDIUM").length,
    high_risk: predictions.filter((item) => item.risk_level === "HIGH").length,
    expiring_within_3_days: predictions.filter((item) => item.days_left <= 3).length,
    actions_required: predictions.filter((item) => item.risk_level !== "LOW").length,
  };

  const alerts = predictions
    .filter(
      (item) =>
        item.risk_level === "HIGH" &&
        (item.days_left <= 30 || item.waste_probability_percent >= 70)
    )
    .slice(0, 10)
    .map((item) => item.dashboard.alert_message);

  return { summary, alerts };
}

export async function runExpiryPredictionJob() {
  await ensureInventoryBatches();
  const salesMap = await buildSalesHistoryMap(14);
  const batches = await InventoryBatch.find()
    .populate("product_id")
    .sort({ expiry_date: 1 })
    .lean();

  const now = new Date();
  const results = [];

  for (const batch of batches) {
    const product = batch.product_id;
    if (!product) continue;

    const history = salesMap.get(batch.sku_id) || [];
    const { avgDailySales, predictedDailyDemand, modelUsed } = getForecastedDailyDemand(
      history,
      fallbackDailySalesForProduct(product)
    );
    const daysLeft = daysBetween(now, batch.expiry_date);
    const predictedSalesTillExpiry = Number((predictedDailyDemand * Math.max(daysLeft, 0)).toFixed(2));
    const riskLevel = determineRisk(predictedSalesTillExpiry, batch.stock_quantity);
    const recommendedAction = actionForRisk(riskLevel);
    const wasteProbabilityPercent = wasteProbability({
      predictedSalesTillExpiry,
      stockQuantity: batch.stock_quantity,
      daysLeft,
    });

    const result = {
      product_id: product._id,
      sku_id: batch.sku_id,
      batch_id: batch.batch_id,
      product_name: product.name,
      category: product.cat,
      days_left: daysLeft,
      avg_daily_sales: avgDailySales,
      predicted_daily_demand: predictedDailyDemand,
      predicted_sales_till_expiry: predictedSalesTillExpiry,
      stock_quantity: batch.stock_quantity,
      waste_probability_percent: wasteProbabilityPercent,
      risk_level: riskLevel,
      recommended_action: recommendedAction,
      dashboard: {
        urgency: urgencyForRisk(riskLevel, daysLeft),
        alert_message:
          riskLevel === "HIGH" && (daysLeft <= 30 || wasteProbabilityPercent >= 70)
            ? `[ALERT] ${product.name} (${batch.batch_id}) may expire before sale. Recommend: ${recommendedAction}`
            : `${product.name} is currently ${riskLevel.toLowerCase()} risk.`,
        model_used: modelUsed,
      },
      created_at: new Date(),
    };

    results.push(result);
  }

  if (results.length) {
    await PredictionResult.bulkWrite(
      results.map((item) => ({
        updateOne: {
          filter: {
            product_id: item.product_id,
            batch_id: item.batch_id,
          },
          update: { $set: item },
          upsert: true,
        },
      }))
    );
  }

  const highRiskAlerts = results.filter(
    (item) =>
      item.risk_level === "HIGH" &&
      (item.days_left <= 30 || item.waste_probability_percent >= 70)
  );
  if (VERBOSE_PREDICTION_LOGS) {
    highRiskAlerts.forEach((item) => console.warn(item.dashboard.alert_message));
  }

  const { summary, alerts } = summarizePredictions(results);
  return {
    success: true,
    generated_at: new Date().toISOString(),
    summary,
    alerts,
    predictions: results,
  };
}

export async function getLatestPredictions() {
  const predictions = await PredictionResult.find()
    .sort({ risk_level: -1, days_left: 1, created_at: -1 })
    .lean();

  const { summary, alerts } = summarizePredictions(predictions);
  return {
    success: true,
    generated_at: predictions[0]?.created_at || null,
    summary,
    alerts,
    predictions,
  };
}

export async function getPredictionsBySku(skuId) {
  const predictions = await PredictionResult.find({ sku_id: skuId })
    .sort({ days_left: 1, created_at: -1 })
    .lean();
  const { summary, alerts } = summarizePredictions(predictions);
  return {
    success: true,
    generated_at: predictions[0]?.created_at || null,
    summary,
    alerts,
    predictions,
  };
}

function buildNextBatchId(skuId, existingCount) {
  return `BATCH-${skuId}-${String(existingCount + 1).padStart(3, "0")}`;
}

export async function listInventoryBatches() {
  await ensureInventoryBatches();
  const batches = await InventoryBatch.find()
    .populate("product_id")
    .sort({ expiry_date: 1, created_at: -1 })
    .lean();

  return batches.map((batch) => ({
    _id: batch._id,
    batch_id: batch.batch_id,
    sku_id: batch.sku_id,
    product_id: batch.product_id?._id,
    product_name: batch.product_id?.name,
    category: batch.product_id?.cat,
    manufacturing_date: batch.manufacturing_date,
    expiry_date: batch.expiry_date,
    stock_quantity: batch.stock_quantity,
    price: batch.price,
    source: batch.source,
    created_at: batch.created_at,
  }));
}

export async function createInventoryBatch(payload = {}) {
  await ensureProductSkus();
  const product = await Product.findById(payload.product_id);
  if (!product) {
    throw new Error("Product not found for batch creation");
  }

  const skuId = buildSku(product);
  const existingCount = await InventoryBatch.countDocuments({ product_id: product._id });
  const batch = await InventoryBatch.create({
    product_id: product._id,
    sku_id: skuId,
    batch_id: payload.batch_id?.trim() || buildNextBatchId(skuId, existingCount),
    manufacturing_date: payload.manufacturing_date,
    expiry_date: payload.expiry_date,
    stock_quantity: Number(payload.stock_quantity || 0),
    price: Number(payload.price || product.price || 0),
    source: "manual",
    created_at: new Date(),
  });

  const totalStock = await InventoryBatch.aggregate([
    { $match: { product_id: product._id } },
    { $group: { _id: "$product_id", total: { $sum: "$stock_quantity" } } },
  ]);
  await Product.updateOne(
    { _id: product._id },
    { $set: { stock: totalStock[0]?.total || 0, skuId } }
  );

  return batch;
}

export async function updateInventoryBatch(batchId, payload = {}) {
  const batch = await InventoryBatch.findOne({ batch_id: batchId });
  if (!batch) {
    throw new Error("Batch not found");
  }

  if (payload.manufacturing_date) batch.manufacturing_date = payload.manufacturing_date;
  if (payload.expiry_date) batch.expiry_date = payload.expiry_date;
  if (payload.stock_quantity != null) batch.stock_quantity = Number(payload.stock_quantity);
  if (payload.price != null) batch.price = Number(payload.price);
  await batch.save();

  const totalStock = await InventoryBatch.aggregate([
    { $match: { product_id: batch.product_id } },
    { $group: { _id: "$product_id", total: { $sum: "$stock_quantity" } } },
  ]);
  await Product.updateOne(
    { _id: batch.product_id },
    { $set: { stock: totalStock[0]?.total || 0 } }
  );

  return batch;
}
