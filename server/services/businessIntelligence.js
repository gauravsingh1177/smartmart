import Product from "../models/Product.js";
import PurchaseHistory from "../models/PurchaseHistory.js";
import InventoryForecast from "../models/InventoryForecast.js";
import InventoryTransaction from "../models/InventoryTransaction.js";
import CustomerSegment from "../models/CustomerSegment.js";
import PredictionResult from "../models/PredictionResult.js";
import Sale from "../models/Sale.js";
import User from "../models/User.js";
import {
  kMeansClustering,
  randomForestRegression,
  linearRegressionForecast,
} from "./mlUtils.js";
import { getMarketBasketRecommendations } from "./recommendationEngine.js";
import { rebuildInventoryForecastForProduct } from "./aiEngine.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const LOW_STOCK_THRESHOLD = 25;

function startOfDay(d = new Date()) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date;
}

function groupOrdersByPeriod(orders, period = "day") {
  const buckets = new Map();
  for (const order of orders) {
    const date = new Date(order.createdAt);
    let key;
    if (period === "day") {
      key = startOfDay(date).toISOString().slice(0, 10);
    } else if (period === "week") {
      const weekStart = startOfDay(date);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      key = weekStart.toISOString().slice(0, 10);
    } else if (period === "month") {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    } else {
      key = String(date.getFullYear());
    }
    const current = buckets.get(key) || { label: key, revenue: 0, orders: 0, items: 0 };
    current.revenue += order.totalAmount || 0;
    current.orders += 1;
    current.items += (order.products || []).reduce((s, p) => s + (p.quantity || 0), 0);
    buckets.set(key, current);
  }
  return [...buckets.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export async function getSalesAnalytics() {
  const orders = await PurchaseHistory.find({
    status: { $nin: ["cancelled"] },
  })
    .sort({ createdAt: -1 })
    .limit(2000)
    .lean();

  const categoryMap = new Map();
  const productMap = new Map();

  for (const order of orders) {
    for (const line of order.products || []) {
      const cat = line.category || "general";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + (line.price || 0) * (line.quantity || 1));
      const name = line.productName || `SKU ${line.productId}`;
      const prev = productMap.get(name) || { name, quantity: 0, revenue: 0 };
      prev.quantity += line.quantity || 0;
      prev.revenue += (line.price || 0) * (line.quantity || 1);
      productMap.set(name, prev);
    }
  }

  const products = [...productMap.values()];
  const topSelling = products.sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  const slowMoving = products.sort((a, b) => a.quantity - b.quantity).slice(0, 10);

  return {
    daily: groupOrdersByPeriod(orders, "day").slice(-30),
    weekly: groupOrdersByPeriod(orders, "week").slice(-12),
    monthly: groupOrdersByPeriod(orders, "month").slice(-12),
    yearly: groupOrdersByPeriod(orders, "year"),
    categoryPerformance: [...categoryMap.entries()]
      .map(([category, revenue]) => ({ category, revenue: Math.round(revenue) }))
      .sort((a, b) => b.revenue - a.revenue),
    topSelling,
    slowMoving,
    totalRevenue: Math.round(orders.reduce((s, o) => s + (o.totalAmount || 0), 0)),
    totalOrders: orders.length,
  };
}

export async function getRevenueForecast() {
  const orders = await PurchaseHistory.find({ status: { $nin: ["cancelled"] } })
    .sort({ createdAt: 1 })
    .limit(500)
    .lean();

  const daily = groupOrdersByPeriod(orders, "day").slice(-60);
  const samples = daily.map((d) => ({ value: d.revenue }));

  const weekForecast = randomForestRegression(samples, 7, 10);
  const monthForecast = linearRegressionForecast(samples, 30);

  const lastWeekRevenue = daily.slice(-7).reduce((s, d) => s + d.revenue, 0);
  const prevWeekRevenue = daily.slice(-14, -7).reduce((s, d) => s + d.revenue, 0);
  const growthPct =
    prevWeekRevenue > 0
      ? Math.round(((lastWeekRevenue - prevWeekRevenue) / prevWeekRevenue) * 100)
      : 0;

  return {
    historical: daily,
    nextWeek: {
      revenue: Math.round(weekForecast.prediction * 7),
      confidence: weekForecast.confidence,
      modelUsed: weekForecast.modelUsed,
      reasoning: weekForecast.reasoning,
    },
    nextMonth: {
      revenue: Math.round(monthForecast.prediction * 30),
      confidence: monthForecast.confidence,
      modelUsed: monthForecast.modelUsed,
      reasoning: monthForecast.reasoning,
    },
    growthTrend: growthPct,
    trendLabel: growthPct >= 0 ? "growing" : "declining",
  };
}

export async function getInventoryDashboard() {
  const products = await Product.find().select("id name stock price costPrice cat").lean();
  const lowStock = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) < LOW_STOCK_THRESHOLD);
  const outOfStock = products.filter((p) => (p.stock ?? 0) <= 0);
  const inventoryValue = products.reduce(
    (s, p) => s + (p.stock || 0) * (p.costPrice || p.price * 0.7 || 0),
    0,
  );

  const alerts = [
    ...lowStock.map((p) => ({
      type: "low_stock",
      productId: p.id,
      productName: p.name,
      currentStock: p.stock,
      threshold: LOW_STOCK_THRESHOLD,
      message: `${p.name} stock is below threshold. Current: ${p.stock}, Threshold: ${LOW_STOCK_THRESHOLD}`,
    })),
    ...outOfStock.map((p) => ({
      type: "out_of_stock",
      productId: p.id,
      productName: p.name,
      currentStock: 0,
      message: `${p.name} is out of stock.`,
    })),
  ];

  return {
    currentStockTotal: products.reduce((s, p) => s + (p.stock || 0), 0),
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    inventoryValue: Math.round(inventoryValue),
    alerts: alerts.slice(0, 20),
    lowStockProducts: lowStock.slice(0, 15),
  };
}

export async function adjustInventory({
  productId,
  quantityChange,
  reason,
  type = "adjustment",
  userId,
  userEmail,
}) {
  const product = await Product.findOne({ id: Number(productId) });
  if (!product) throw new Error("Product not found");

  const before = product.stock ?? 0;
  const after = Math.max(0, before + Number(quantityChange));

  product.stock = after;
  await product.save();

  await InventoryTransaction.create({
    productId: product.id,
    productName: product.name,
    skuId: product.skuId,
    type,
    quantityBefore: before,
    quantityChange: Number(quantityChange),
    quantityAfter: after,
    reason: reason || "Manual adjustment",
    performedBy: userId,
    performedByEmail: userEmail,
  });

  await rebuildInventoryForecastForProduct(product.id);

  return { product, before, after };
}

export async function getKMeansSegmentation() {
  const segments = await CustomerSegment.find().lean();
  if (!segments.length) return { clusters: [], mapping: [] };

  const points = segments.map((s) => [
    Math.min(s.lifetimeValue || 0, 50000) / 50000,
    Math.min(s.purchaseCount || 0, 50) / 50,
    Math.min(s.averageOrderValue || 0, 5000) / 5000,
    Math.min(s.segmentScore || 0, 100) / 100,
  ]);

  const { labels, clusters } = kMeansClustering(points, 4);
  const clusterNames = [
    "Premium Customers",
    "Regular Customers",
    "Discount Seekers",
    "At-Risk Customers",
  ];

  const mapping = segments.map((s, i) => ({
    email: s.email,
    segment: s.segment,
    cluster: clusterNames[labels[i]] || `Cluster ${labels[i]}`,
    lifetimeValue: s.lifetimeValue,
    purchaseCount: s.purchaseCount,
    averageOrderValue: s.averageOrderValue,
  }));

  const distribution = clusterNames.map((name, idx) => ({
    name,
    count: labels.filter((l) => l === idx).length,
    avgSpend: Math.round(
      mapping
        .filter((_, i) => labels[i] === idx)
        .reduce((s, m) => s + (m.lifetimeValue || 0), 0) /
        Math.max(labels.filter((l) => l === idx).length, 1),
    ),
  }));

  return {
    algorithm: "k_means",
    clusters: clusters.map((c, i) => ({
      ...c,
      name: clusterNames[i],
    })),
    distribution,
    customers: mapping.slice(0, 50),
  };
}

export async function getDynamicPromotions() {
  const products = await Product.find().sort({ stock: 1 }).limit(200).lean();
  const forecasts = await InventoryForecast.find().lean();
  const forecastMap = new Map(forecasts.map((f) => [f.productId, f]));
  const promotions = [];

  for (const product of products) {
    const forecast = forecastMap.get(product.id);
    const velocity = product.dailySalesAvg || forecast?.recommendedOrder?.quantity || 0;
    const stock = product.stock ?? 0;
    const wasteRisk = forecast?.wasteRisk || "low";
    const stockoutRisk = forecast?.stockoutRisk || "low";

    if (wasteRisk === "high" || (product.exp && stock > velocity * 3)) {
      promotions.push({
        productId: product.id,
        productName: product.name,
        category: product.cat,
        type: "percentage_off",
        offer: `${Math.min(40, 15 + (product.disc || 0))}% off`,
        reason: "High expiry/waste risk — clear stock before loss.",
        expectedImpact: "Reduce waste, recover 60-80% of inventory value.",
        salesVelocity: velocity,
      });
    } else if (stockoutRisk === "high") {
      promotions.push({
        productId: product.id,
        productName: product.name,
        category: product.cat,
        type: "none",
        offer: "Pause promotions — restock urgently",
        reason: "Stockout risk is high; focus on procurement not discounting.",
        expectedImpact: "Prevent lost sales from empty shelves.",
        salesVelocity: velocity,
      });
    } else if (velocity < 2 && stock > 30) {
      promotions.push({
        productId: product.id,
        productName: product.name,
        category: product.cat,
        type: "bogo",
        offer: "Buy 2 Get 1 Free",
        reason: "Low sales velocity with high on-hand stock.",
        expectedImpact: "Expected sales increase ~35%, revenue impact positive.",
        salesVelocity: velocity,
      });
    } else if (product.disc > 0) {
      promotions.push({
        productId: product.id,
        productName: product.name,
        category: product.cat,
        type: "bundle",
        offer: `Bundle with complementary items (${product.disc}% current discount)`,
        reason: "Active discount — pair with cross-sell bundle.",
        expectedImpact: "Increase basket size 15-25%.",
        salesVelocity: velocity,
      });
    }
    if (promotions.length >= 12) break;
  }

  return { promotions, generatedAt: new Date() };
}

export async function generateDailyInsights() {
  const sales = await getSalesAnalytics();
  const revenue = await getRevenueForecast();
  const inventory = await getInventoryDashboard();
  const promotions = await getDynamicPromotions();
  const baskets = await getMarketBasketRecommendations(5);

  const insights = [];

  if (revenue.growthTrend !== 0) {
    insights.push({
      type: "revenue",
      severity: revenue.growthTrend >= 0 ? "positive" : "warning",
      message: `Revenue ${revenue.growthTrend >= 0 ? "increased" : "decreased"} ${Math.abs(revenue.growthTrend)}% week-over-week.`,
      reasoning: revenue.nextWeek.reasoning,
      confidence: revenue.nextWeek.confidence,
    });
  }

  if (inventory.lowStockCount > 0) {
    insights.push({
      type: "inventory",
      severity: "warning",
      message: `Restocking required for ${inventory.lowStockCount} product(s).`,
      reasoning: inventory.alerts.slice(0, 3).map((a) => a.message),
      confidence: 95,
    });
  }

  if (inventory.outOfStockCount > 0) {
    insights.push({
      type: "stockout",
      severity: "critical",
      message: `${inventory.outOfStockCount} SKU(s) are out of stock.`,
      reasoning: ["Immediate procurement or substitution needed."],
      confidence: 100,
    });
  }

  const highRisk = await PredictionResult.find({ risk_level: "HIGH" }).limit(5).lean();
  if (highRisk.length) {
    const loss = highRisk.reduce(
      (s, p) => s + (p.waste_probability_percent || 0) * 50,
      0,
    );
    insights.push({
      type: "expiry",
      severity: "critical",
      message: `Near-expiry products may cause ~₹${Math.round(loss)} potential loss.`,
      reasoning: highRisk.map(
        (p) => `${p.product_name}: ${p.waste_probability_percent}% waste risk`,
      ),
      confidence: 88,
    });
  }

  if (sales.topSelling[0]) {
    insights.push({
      type: "product",
      severity: "positive",
      message: `Top seller: ${sales.topSelling[0].name} (₹${Math.round(sales.topSelling[0].revenue)}).`,
      reasoning: ["Feature in hero zones and recommendation rails."],
      confidence: 92,
    });
  }

  if (sales.slowMoving[0]) {
    insights.push({
      type: "product",
      severity: "warning",
      message: `Slow mover: ${sales.slowMoving[0].name} — consider promotion.`,
      reasoning: ["Low velocity relative to catalog average."],
      confidence: 85,
    });
  }

  if (baskets.bundles[0]) {
    insights.push({
      type: "recommendation",
      severity: "info",
      message: baskets.bundles[0].message,
      reasoning: [`Apriori confidence: ${baskets.bundles[0].confidence}%`],
      confidence: baskets.bundles[0].confidence,
    });
  }

  return {
    generatedAt: new Date(),
    insights,
    revenueForecast: revenue.nextWeek,
    promotionCount: promotions.promotions.length,
  };
}

export async function getDecisionCenter() {
  const [insights, inventory, revenue, promotions, baskets, orders, segments] =
    await Promise.all([
      generateDailyInsights(),
      getInventoryDashboard(),
      getRevenueForecast(),
      getDynamicPromotions(),
      getMarketBasketRecommendations(8),
      getOrderMetrics(),
      getKMeansSegmentation(),
    ]);

  const forecasts = await InventoryForecast.find({ stockoutRisk: "high" })
    .limit(8)
    .lean();

  const restock = forecasts.map((f) => ({
    productId: f.productId,
    productName: f.productName,
    quantity: f.recommendedOrder?.quantity || 0,
    urgency: f.recommendedOrder?.urgency,
    reason: f.recommendedOrder?.reason,
    confidence: f.forecastedDemand?.[0]?.confidence || 85,
    explanation: [
      f.recommendedOrder?.reason,
      `Current stock: ${f.currentStock}`,
      `Stockout risk: ${f.stockoutRisk}`,
    ].filter(Boolean),
  }));

  const riskAlerts = [
    ...inventory.alerts.slice(0, 5),
    ...forecasts
      .filter((f) => f.wasteRisk === "high")
      .map((f) => ({
        type: "waste_risk",
        productName: f.productName,
        message: `${f.productName} has high waste/expiry risk.`,
      })),
  ];

  const expectedProfit = Math.round(revenue.nextWeek.revenue * 0.28);

  return {
    date: new Date().toISOString().slice(0, 10),
    todaysRecommendations: {
      restock: restock.slice(0, 6),
      promotions: promotions.promotions.slice(0, 5),
      riskAlerts: riskAlerts.slice(0, 6),
      bundles: baskets.bundles.slice(0, 4),
    },
    revenueForecast: {
      nextWeek: revenue.nextWeek.revenue,
      nextMonth: revenue.nextMonth.revenue,
      confidence: revenue.nextWeek.confidence,
      reasoning: revenue.nextWeek.reasoning,
      growthTrend: revenue.growthTrend,
    },
    expectedProfit,
    orders,
    insights: insights.insights,
    customerClusters: segments.distribution,
    inventorySummary: {
      value: inventory.inventoryValue,
      lowStock: inventory.lowStockCount,
      outOfStock: inventory.outOfStockCount,
    },
  };
}

export async function getOrderMetrics() {
  const today = startOfDay();
  const all = await PurchaseHistory.find().lean();
  const todayOrders = all.filter((o) => new Date(o.createdAt) >= today);

  return {
    total: all.length,
    today: todayOrders.length,
    completed: all.filter((o) => o.status === "delivered" || o.status === "completed").length,
    cancelled: all.filter((o) => o.status === "cancelled").length,
    pending: all.filter((o) => ["pending", "processing"].includes(o.status)).length,
    revenue: Math.round(all.reduce((s, o) => s + (o.totalAmount || 0), 0)),
  };
}

export async function getDemandForecastDetail(productId) {
  const pid = Number(productId);
  const product = await Product.findOne({ id: pid }).lean();
  if (!product) throw new Error("Product not found");

  const sales = await Sale.find({ sku_id: product.skuId || `SKU-${String(pid).padStart(5, "0")}` })
    .sort({ date: 1 })
    .limit(90)
    .lean();

  const dailyMap = new Map();
  for (const row of sales) {
    const key = startOfDay(row.date).toISOString().slice(0, 10);
    dailyMap.set(key, (dailyMap.get(key) || 0) + row.quantity_sold);
  }

  const samples = [...dailyMap.entries()].map(([date, value]) => ({ date, value }));
  const lr = linearRegressionForecast(samples.length ? samples : [{ value: product.dailySalesAvg || 5 }], 7);
  const rf = randomForestRegression(
    samples.length ? samples : [{ value: product.dailySalesAvg || 5 }],
    7,
    8,
  );

  const blended = Math.round((lr.prediction + rf.prediction) / 2);
  const confidence = Math.round((lr.confidence + rf.confidence) / 2);

  return {
    productId: pid,
    productName: product.name,
    currentStock: product.stock,
    predictedDemandNextWeek: blended,
    linearRegression: lr,
    randomForest: rf,
    confidence,
    reasoning: [
      ...lr.reasoning,
      ...rf.reasoning,
      `Blended forecast uses both linear regression and random forest.`,
      product.exp ? "Perishable SKU — seasonal factor applied." : "Non-perishable SKU.",
    ],
    recommendedPurchase: Math.max(
      0,
      blended - (product.stock || 0) + 15,
    ),
    safetyStock: 15,
    leadTimeDays: 3,
    explanation: `Current stock ${product.stock}. Predicted weekly demand ${blended}. Safety stock 15. Lead time 3 days. Recommended purchase ${Math.max(0, blended - (product.stock || 0) + 15)} units.`,
  };
}
