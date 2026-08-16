import Product from "../models/Product.js";
import ProductAnalytics from "../models/ProductAnalytics.js";
import PurchaseHistory from "../models/PurchaseHistory.js";
import CustomerBehavior from "../models/CustomerBehavior.js";
import CustomerSegment from "../models/CustomerSegment.js";
import InventoryForecast from "../models/InventoryForecast.js";
import MarketingAutomation from "../models/MarketingAutomation.js";
import User from "../models/User.js";
import Sale from "../models/Sale.js";
import { randomForestRegression, linearRegressionForecast } from "./mlUtils.js";

const daysBetween = (a, b) => Math.floor((b - a) / (1000 * 60 * 60 * 24));

export async function refreshConversionForProduct(productId) {
  const doc = await ProductAnalytics.findOne({ productId });
  if (!doc) return;
  const conversionRate = doc.viewCount > 0 ? doc.purchaseCount / doc.viewCount : 0;
  let trend = "stable";
  if (conversionRate > 0.12) trend = "trending";
  else if (conversionRate < 0.02 && doc.viewCount > 20) trend = "declining";
  await ProductAnalytics.updateOne(
    { productId },
    { $set: { conversionRate, trend, lastUpdated: new Date() } }
  );
}

export async function updateProductAnalyticsFromBehavior(eventType, productId, productName, category) {
  if (productId == null || Number.isNaN(Number(productId))) return;

  const inc = {};
  if (eventType === "view") inc.viewCount = 1;
  if (eventType === "click") inc.clickCount = 1;
  if (Object.keys(inc).length === 0) return;

  await ProductAnalytics.findOneAndUpdate(
    { productId: Number(productId) },
    {
      $inc: inc,
      $set: {
        productName: productName || "Unknown",
        category: category || "general",
        lastUpdated: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  await refreshConversionForProduct(Number(productId));
}

export async function recordPurchaseAnalytics(productId, quantity, unitPrice) {
  const pid = Number(productId);
  await ProductAnalytics.findOneAndUpdate(
    { productId: pid },
    {
      $inc: { purchaseCount: quantity, revenue: unitPrice * quantity },
      $set: { lastUpdated: new Date() },
    },
    { upsert: true, new: true }
  );
  await refreshConversionForProduct(pid);
}

export async function rebuildInventoryForecastForProduct(productId) {
  const pid = Number(productId);
  const product = await Product.findOne({ id: pid });
  if (!product) return;

  const analytics = (await ProductAnalytics.findOne({ productId: pid })) || {
    viewCount: 0,
    clickCount: 0,
    purchaseCount: 0,
  };

  const stock = product.stock != null ? product.stock : 100;
  const sku = product.skuId || `SKU-${String(pid).padStart(5, "0")}`;
  const saleRows = await Sale.find({ sku_id: sku }).sort({ date: 1 }).limit(60).lean();
  const samples =
    saleRows.length > 0
      ? saleRows.map((r) => ({ value: r.quantity_sold }))
      : [
          {
            value: Math.max(
              1,
              (analytics.purchaseCount || 0) * 0.35 +
                (analytics.clickCount || 0) * 0.08 +
                (analytics.viewCount || 0) * 0.015,
            ),
          },
        ];

  const lr = linearRegressionForecast(samples, 7);
  const rf = randomForestRegression(samples, 7, 6);
  const weeklyDemand = Math.max(1, Math.round((lr.prediction + rf.prediction) / 2));
  const confidence = Math.round((lr.confidence + rf.confidence) / 2);

  let stockoutRisk = "low";
  if (stock < weeklyDemand * 1.5) stockoutRisk = "high";
  else if (stock < weeklyDemand * 3) stockoutRisk = "medium";

  let wasteRisk = "low";
  if (product.exp && stock > weeklyDemand * 4) wasteRisk = "high";
  else if (product.exp && stock > weeklyDemand * 2) wasteRisk = "medium";

  const safetyStock = 15;
  const leadTimeDemand = Math.ceil(weeklyDemand * 0.5);
  const need = Math.max(0, weeklyDemand + safetyStock + leadTimeDemand - stock);

  const recommendedOrder = {
    quantity: need,
    urgency: stockoutRisk === "high" ? "immediate" : need > 0 ? "this_week" : "this_month",
    reason:
      stockoutRisk === "high"
        ? `Predicted demand ${weeklyDemand}/week exceeds stock (${stock}). Safety stock ${safetyStock}, lead time buffer ${leadTimeDemand}.`
        : wasteRisk === "high"
          ? "Near-expiry SKU with high on-hand stock — run a promo."
          : `Demand forecast balanced. Weekly demand ~${weeklyDemand} units (confidence ${confidence}%).`,
    safetyStock,
    leadTimeDays: 3,
    explanation: [
      ...lr.reasoning,
      ...rf.reasoning,
      `Blended ML forecast: linear regression + random forest.`,
      `Recommended purchase: ${need} units.`,
    ],
  };

  const forecastedDemand = [
    {
      week: 1,
      predictedSales: weeklyDemand,
      confidence,
      date: new Date(),
      modelUsed: "hybrid_lr_rf",
      reasoning: recommendedOrder.explanation,
    },
  ];

  await InventoryForecast.findOneAndUpdate(
    { productId: pid },
    {
      $set: {
        productName: product.name,
        category: product.cat,
        currentStock: stock,
        reorderLevel: Math.ceil(weeklyDemand * 2),
        stockoutRisk,
        wasteRisk,
        recommendedOrder,
        forecastedDemand,
        trend: (analytics.purchaseCount || 0) > (analytics.viewCount || 1) * 0.05 ? "increasing" : "stable",
        lastForecastUpdate: new Date(),
      },
    },
    { upsert: true, new: true }
  );
}

export async function rebuildAllInventoryForecasts() {
  const products = await Product.find().select("id").lean();
  for (const p of products) {
    await rebuildInventoryForecastForProduct(p.id);
  }
}

export async function rebuildCustomerSegment(userId) {
  const user = await User.findById(userId);
  if (!user) return null;

  const purchases = await PurchaseHistory.find({ userId }).sort({ createdAt: -1 });
  const behaviors = await CustomerBehavior.find({ userId }).sort({ timestamp: -1 }).limit(500);

  const totalSpent = purchases.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const purchaseCount = purchases.length;
  const lastPurchase = purchases[0]?.createdAt || null;
  const daysSince = lastPurchase ? daysBetween(new Date(lastPurchase), new Date()) : 999;

  const categorySpend = {};
  purchases.forEach((o) => {
    (o.products || []).forEach((line) => {
      const c = line.category || "general";
      categorySpend[c] = (categorySpend[c] || 0) + (line.price || 0) * (line.quantity || 1);
    });
  });
  const preferredCategories = Object.entries(categorySpend)
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => c)
    .slice(0, 5);

  const avgDiscountOrder =
    purchases.length > 0
      ? purchases.reduce((sum, o) => {
          const disc = (o.products || []).reduce((d, l) => d + (l.discount || 0), 0);
          return sum + disc;
        }, 0) / purchases.length
      : 0;

  const clickEvents = behaviors.filter((b) => b.eventType === "click").length;
  const viewEvents = behaviors.filter((b) => b.eventType === "view").length;

  let segment = "browser";
  let churnRisk = false;
  let segmentScore = 40;

  if (purchaseCount === 0 && viewEvents + clickEvents < 5) {
    segment = "new";
    segmentScore = 25;
  } else if (totalSpent >= 8000 || purchaseCount >= 12) {
    segment = "VIP";
    segmentScore = 92;
  } else if (purchaseCount >= 5) {
    segment = "frequent_buyer";
    segmentScore = 78;
  } else if (avgDiscountOrder > 80 || preferredCategories.length === 0 && clickEvents > 30) {
    segment = "deal_chaser";
    segmentScore = 55;
  } else if (purchaseCount > 0 && daysSince > 45) {
    segment = "at_risk";
    churnRisk = true;
    segmentScore = 35;
  } else if (purchaseCount === 0 && clickEvents + viewEvents > 40) {
    segment = "browser";
    segmentScore = 42;
  }

  if (daysSince > 90 && purchaseCount > 0) {
    segment = "inactive";
    churnRisk = true;
    segmentScore = 20;
  }

  const aov = purchaseCount ? totalSpent / purchaseCount : 0;
  const recommendedOffers = [];
  if (segment === "at_risk" || segment === "inactive") {
    recommendedOffers.push({
      offerId: "winback-10",
      type: "percentage_off",
      value: 10,
      relevanceScore: 88,
    });
  }
  if (segment === "deal_chaser") {
    recommendedOffers.push({
      offerId: "flash-15",
      type: "percentage_off",
      value: 15,
      relevanceScore: 80,
    });
  }
  if (segment === "VIP") {
    recommendedOffers.push({
      offerId: "vip-shipping",
      type: "free_shipping",
      value: 0,
      relevanceScore: 95,
    });
  }

  const normalizedOffers = recommendedOffers.map((offer) => ({
    offerId: String(offer.offerId || ""),
    type: String(offer.type || "percentage_off"),
    value: Number(offer.value || 0),
    relevanceScore: Number(offer.relevanceScore || 0),
  }));

  if (!Array.isArray(normalizedOffers)) {
    throw new Error("recommendedOffers must be an array");
  }

  let nextBestAction =
    "Send personalized category recommendations based on last viewed products.";
  if (segment === "at_risk") nextBestAction = "SMS: We miss you — 10% off your next order this week.";
  if (segment === "browser") nextBestAction = "Email: Complete first purchase with free delivery over ₹199.";
  if (segment === "deal_chaser") nextBestAction = "Push limited-time bundle offers in top discount categories.";

  const payload = {
    email: user.email,
    segment,
    segmentScore,
    lifetimeValue: totalSpent,
    purchaseCount,
    lastPurchaseDate: lastPurchase,
    daysSinceLastPurchase: daysSince === 999 ? null : daysSince,
    averageOrderValue: aov,
    preferredCategories,
    churnRisk,
    recommendedOffers: normalizedOffers,
    nextBestAction,
    lastSegmentUpdate: new Date(),
  };

  try {
    const doc = await CustomerSegment.findOneAndUpdate(
      { userId },
      { $set: payload },
      { upsert: true, new: true }
    );
    return doc;
  } catch (error) {
    if (!String(error?.message || "").includes("recommendedOffers")) {
      throw error;
    }

    await CustomerSegment.deleteOne({ userId });
    const recreated = await CustomerSegment.create({
      userId,
      ...payload,
    });
    return recreated;
  }
}

export async function rebuildAllCustomerSegments() {
  const users = await User.find().select("_id").lean();
  for (const u of users) {
    await rebuildCustomerSegment(u._id);
  }
}

const defaultCampaigns = [
  {
    campaignId: "camp-abandoned-cart",
    campaignName: "Abandoned cart — SMS reminder",
    campaignType: "abandoned_cart",
    targetSegments: ["browser", "deal_chaser", "frequent_buyer"],
    triggerCondition: { event: "cart_idle_24h", parameters: { hours: 24 } },
    message: {
      subject: "You left items in your cart",
      body: "Complete checkout now and get 10% off with code SAVE10.",
      cta: "Checkout",
      channel: "sms",
    },
    offer: "percentage_off",
    offerValue: 10,
    status: "active",
    targetAudience: { totalUsers: 0, sentCount: 0, openCount: 0, clickCount: 0, conversionCount: 0 },
    performance: { openRate: 0, clickRate: 0, conversionRate: 0, roi: 0 },
    sentTo: [],
  },
  {
    campaignId: "camp-personalized-offers",
    campaignName: "Personalized offers from AI segments",
    campaignType: "personalized_offer",
    targetSegments: ["VIP", "frequent_buyer", "at_risk"],
    triggerCondition: { event: "segment_refresh", parameters: {} },
    message: {
      subject: "Curated for you",
      body: "Based on your shopping habits, here are this week's best picks.",
      cta: "Shop now",
      channel: "sms",
    },
    offer: "percentage_off",
    offerValue: 12,
    status: "active",
    targetAudience: { totalUsers: 0, sentCount: 0, openCount: 0, clickCount: 0, conversionCount: 0 },
    performance: { openRate: 0, clickRate: 0, conversionRate: 0, roi: 0 },
    sentTo: [],
  },
];

export async function ensureDefaultCampaigns() {
  const count = await MarketingAutomation.countDocuments();
  if (count > 0) return;
  await MarketingAutomation.insertMany(defaultCampaigns);
}

export async function logSmsDispatch({ userId, email, campaignId, message }) {
  const exists = await MarketingAutomation.findOne({ campaignId });
  if (!exists) return;
  await MarketingAutomation.updateOne(
    { campaignId },
    {
      $push: {
        sentTo: {
          userId,
          email,
          sentDate: new Date(),
          status: "sent",
        },
      },
      $inc: { "targetAudience.sentCount": 1 },
    }
  );
  void message;
}

export async function buildCustomerExpenseReport(userId) {
  const purchases = await PurchaseHistory.find({ userId }).sort({ createdAt: -1 }).limit(120).lean();
  const behaviors = await CustomerBehavior.find({ userId }).sort({ timestamp: -1 }).limit(400).lean();

  const totalSpent = purchases.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const orderCount = purchases.length;
  const activeMonths = new Set(
    behaviors.map((b) => (b.timestamp || b.createdAt || new Date()).toString().slice(0, 7))
  ).size;
  const visitSignals = behaviors.filter((b) =>
    ["view", "click", "scroll"].includes(b.eventType)
  ).length;

  const categoryTotals = {};
  purchases.forEach((o) => {
    (o.products || []).forEach((line) => {
      const c = line.category || "general";
      categoryTotals[c] = (categoryTotals[c] || 0) + (line.price || 0) * (line.quantity || 1);
    });
  });

  const impliedMonthlyBudget =
    orderCount > 0 ? Math.round(totalSpent / Math.max(1, activeMonths || 1)) : 0;

  const smsPreview = `SmartMart: You've spent ₹${Math.round(
    totalSpent
  )} in ${orderCount} orders. Typical monthly pace ~₹${impliedMonthlyBudget}. Tap for personalized offers on your favourite categories.`;

  return {
    totalSpent,
    orderCount,
    activeMonths,
    visitSignals,
    impliedMonthlyBudget,
    categoryTotals,
    smsPreview,
    recentOrders: purchases.slice(0, 8),
  };
}

export async function syncProductAnalyticsFromBehavior() {
  const agg = await CustomerBehavior.aggregate([
    { $match: { productId: { $exists: true, $ne: null } } },
    {
      $group: {
        _id: "$productId",
        clicks: { $sum: { $cond: [{ $eq: ["$eventType", "click"] }, 1, 0] } },
        views: { $sum: { $cond: [{ $eq: ["$eventType", "view"] }, 1, 0] } },
        name: { $last: "$productName" },
        category: { $last: "$category" },
      },
    },
  ]);

  for (const row of agg) {
    const pid = Number(row._id);
    if (!Number.isFinite(pid)) continue;
    await ProductAnalytics.findOneAndUpdate(
      { productId: pid },
      {
        $max: { clickCount: row.clicks, viewCount: row.views },
        $set: {
          productName: row.name || `Product #${pid}`,
          category: row.category || "general",
          lastUpdated: new Date(),
        },
      },
      { upsert: true, new: true },
    );
    await refreshConversionForProduct(pid);
  }
}

export async function runFullAiRefresh() {
  await syncProductAnalyticsFromBehavior();
  await rebuildAllInventoryForecasts();
  await rebuildAllCustomerSegments();
  await ensureDefaultCampaigns();

  return {
    productAnalytics: await ProductAnalytics.countDocuments(),
    inventoryForecasts: await InventoryForecast.countDocuments(),
    customerSegments: await CustomerSegment.countDocuments(),
    campaigns: await MarketingAutomation.countDocuments(),
  };
}

export async function applyAdminSuggestion(userId, payload = {}) {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const segment = await CustomerSegment.findOne({ userId });
  const { suggestionType, offerId, title, description } = payload;

  let smsBody = "";
  let campaignId = "camp-personalized-offers";

  if (suggestionType === "offer" && offerId) {
    const offer =
      segment?.recommendedOffers?.find((item) => item.offerId === offerId) || null;
    const value = offer?.value ?? 10;
    const code = String(offerId).replace(/-/g, "").toUpperCase().slice(0, 12);
    smsBody = `SmartMart: Hi ${user.name?.split(" ")[0] || "there"}! Your ${value}% off is active. Use code ${code} at checkout this week.`;
    if (offer?.type === "free_shipping") {
      smsBody = `SmartMart: VIP perk unlocked — free delivery on your next order over Rs 199.`;
    }
  } else if (suggestionType === "nextAction") {
    smsBody = `SmartMart: ${segment?.nextBestAction || description || title}`;
    campaignId = "camp-abandoned-cart";
  } else if (suggestionType === "expense_sms") {
    const report = await buildCustomerExpenseReport(userId);
    smsBody = report.smsPreview;
  } else {
    smsBody = description || title || "SmartMart: We picked new offers for you — open the app to explore.";
  }

  await logSmsDispatch({
    userId,
    email: user.email,
    campaignId,
    message: smsBody,
  });

  if (segment) {
    await CustomerSegment.updateOne(
      { userId },
      {
        $set: {
          nextBestAction: `Applied: ${title || suggestionType} (${new Date().toLocaleDateString()})`,
        },
      },
    );
  }

  return {
    success: true,
    message: `Applied for ${user.email}. Campaign log updated.`,
    smsPreview: smsBody,
  };
}

export async function broadcastMarketingCampaign(campaignId) {
  const campaign = await MarketingAutomation.findOne({ campaignId });
  if (!campaign) throw new Error("Campaign not found");

  const segments = campaign.targetSegments?.length
    ? await CustomerSegment.find({ segment: { $in: campaign.targetSegments } })
    : await CustomerSegment.find().limit(50);

  let sent = 0;
  for (const row of segments) {
    const user = await User.findById(row.userId);
    if (!user?.email) continue;
    await logSmsDispatch({
      userId: row.userId,
      email: user.email,
      campaignId: campaign.campaignId,
      message: campaign.message?.body || campaign.campaignName,
    });
    sent += 1;
  }

  await MarketingAutomation.updateOne(
    { campaignId },
    {
      $set: {
        "targetAudience.totalUsers": segments.length,
        status: "active",
      },
    },
  );

  return { sent, totalTargets: segments.length };
}

const CATEGORY_RULES = [
  {
    cat: "fruits",
    keywords: ["fruit", "vegetable", "banana", "apple", "tomato", "onion", "potato", "broccoli", "mango", "avocado", "kiwi", "melon", "spinach", "mint", "coriander"],
    tags: ["fresh"],
    storageCondition: "normal",
    isPerishable: true,
    expiryInDays: 4,
  },
  {
    cat: "dairy",
    keywords: ["milk", "bread", "country eggs", "eggs", "egg", "butter", "curd", "paneer", "cheese", "yogurt", "bun", "croissant"],
    tags: ["daily essentials"],
    storageCondition: "refrigerated",
    isPerishable: true,
    expiryInDays: 5,
  },
  {
    cat: "staples",
    keywords: ["atta", "rice", "oil", "dal", "flour", "ghee", "salt", "sugar", "mustard oil"],
    tags: ["essentials"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 180,
  },
  {
    cat: "meat",
    keywords: ["fish", "chicken", "meat", "mutton", "seafood", "prawn"],
    tags: ["protein"],
    storageCondition: "refrigerated",
    isPerishable: true,
    expiryInDays: 2,
  },
  {
    cat: "breakfast",
    keywords: ["masala", "dry fruit", "cereal", "sauce", "ketchup", "fruit jam", "jam", "flakes", "muffin", "croissant", "trail mix", "nuts", "oats", "peanut butter", "spread"],
    tags: ["breakfast"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 90,
  },
  {
    cat: "snacks",
    keywords: ["chips", "snack", "biscuit", "cookies", "namkeen", "noodle", "packaged", "cracker", "wafer"],
    tags: ["bestseller"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 120,
  },
  {
    cat: "beverages",
    keywords: ["tea", "coffee", "juice", "mango juice", "sparkling lemon", "drink", "cola", "cafe", "mocha", "latte", "energy"],
    tags: ["refreshing"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 90,
  },
  {
    cat: "frozen",
    keywords: ["frozen", "ice cream", "fries"],
    tags: ["frozen"],
    storageCondition: "frozen",
    isPerishable: true,
    expiryInDays: 45,
  },
  {
    cat: "home",
    keywords: ["lamp", "jar", "storage", "tissue", "freshener", "cushion", "home"],
    tags: ["utility"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 365,
  },
  {
    cat: "toys",
    keywords: ["toy", "puzzle", "teddy", "block", "game"],
    tags: ["fun"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 365,
  },
  {
    cat: "electronics",
    keywords: ["speaker", "charger", "cable", "earbud", "mouse", "bulb", "power bank"],
    tags: ["tech"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 365,
  },
  {
    cat: "mobiles",
    keywords: ["phone", "mobile", "iphone", "android", "case", "screen guard", "neckband", "tripod"],
    tags: ["mobile"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 365,
  },
  {
    cat: "beauty",
    keywords: ["serum", "face wash", "balm", "mist", "gel", "beauty"],
    tags: ["self care"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 240,
  },
  {
    cat: "personal",
    keywords: ["soap", "shampoo", "toothpaste", "toothbrush", "handwash", "lotion", "powder", "personal care"],
    tags: ["self care"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 240,
  },
  {
    cat: "laundry",
    keywords: ["detergent", "laundry", "softener", "mop", "floor cleaner", "rin", "surf excel", "wheel"],
    tags: ["utility"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 365,
  },
  {
    cat: "baby",
    keywords: ["baby", "baby lotion", "diaper", "wipes", "cerelac", "pampers"],
    tags: ["baby care"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 240,
  },
  {
    cat: "fashion",
    keywords: ["shirt", "hoodie", "bag", "wallet", "cap", "socks", "tote", "fashion", "shoe", "shoes", "sneaker", "sandals", "slides"],
    tags: ["daily"],
    storageCondition: "normal",
    isPerishable: false,
    expiryInDays: 365,
  },
];

function titleCase(value = "") {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function inferCategoryRule(name = "", brand = "") {
  const haystack = `${name} ${brand}`.toLowerCase();
  let bestRule = null;
  let bestScore = 0;

  for (const rule of CATEGORY_RULES) {
    const matches = rule.keywords.filter((keyword) => haystack.includes(keyword));
    if (!matches.length) continue;
    const score = matches.reduce((sum, keyword) => sum + keyword.length, 0);
    if (score > bestScore) {
      bestRule = rule;
      bestScore = score;
    }
  }

  return bestRule;
}

function detectCategory(name = "", brand = "") {
  return inferCategoryRule(name, brand) || CATEGORY_RULES[0];
}

function getCategoryRule(category = "") {
  return (
    CATEGORY_RULES.find(
      (rule) => rule.cat === String(category || "").toLowerCase(),
    ) || null
  );
}

function buildProductDescription(name, brand, category, unit, isPerishable) {
  const categoryCopy = {
    fruits: `Fresh ${name.toLowerCase()} selected for everyday cooking, salads, and quick home use.`,
    dairy: `${name} from ${brand} packed for daily breakfast, cooking, and dairy needs.`,
    staples: `${name} is a pantry essential suited for regular household cooking and bulk kitchen use.`,
    meat: `${name} is packed for quick meal prep with chilled handling for better freshness.`,
    breakfast: `${name} is a breakfast-ready item that fits quick meals, spreads, or pantry restocking.`,
    snacks: `${name} is a ready-to-eat snack option for tea-time, office breaks, and quick cravings.`,
    beverages: `${name} is a grab-and-go drink option for quick refreshment and daily convenience.`,
    frozen: `${name} is stored frozen for easy prep and longer shelf support in fast-moving grocery inventory.`,
    household: `${name} is a household cleaning essential for regular home care and utility restocking.`,
    personal: `${name} is a personal care essential for everyday hygiene and self-care routines.`,
    laundry: `${name} supports routine laundry and cleaning needs for regular home use.`,
    baby: `${name} is a baby-care essential selected for frequent replenishment and trusted routine use.`,
    beauty: `${name} is a beauty and self-care item suited for routine grooming and quick replenishment.`,
    fashion: `${name} is an everyday fashion item designed for fast discovery and simple repeat purchase.`,
    electronics: `${name} is a quick-buy electronics accessory built for convenience and repeat demand.`,
    mobiles: `${name} is a mobile accessory for daily use, upgrades, and quick impulse purchases.`,
    home: `${name} is a practical home-use item that fits decor, utility, or storage needs.`,
    toys: `${name} is a playful gift and activity item suited for family and kids shopping.`,
    cafe: `${name} is a cafe-style ready item suited for quick bites, beverages, and on-demand ordering.`,
  };
  const base =
    categoryCopy[String(category || "").toLowerCase()] ||
    `${name} from ${brand}, prepared for quick online discovery and reliable everyday use.`;
  const unitCopy = unit ? ` Pack size: ${unit}.` : "";
  const freshnessCopy = isPerishable
    ? " Best stored and sold within its freshness window."
    : " Suitable for regular shelf storage under recommended conditions.";
  return `${base}${unitCopy}${freshnessCopy}`;
}

async function getNextProductId() {
  const latest = await Product.findOne()
    .sort({ id: -1 })
    .select("id")
    .lean();
  return Number(latest?.id || 0) + 1;
}

async function deriveProductSignals({
  name,
  brand,
  category,
  price,
  existingProduct,
  input,
}) {
  const normalizedName = String(name || "").trim();
  const normalizedBrand = String(brand || "").trim();
  const sameProduct =
    existingProduct ||
    (await Product.findOne({
      name: new RegExp(`^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
      brand: new RegExp(`^${normalizedBrand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    }).lean());

  const categoryProducts = await Product.find({ cat: category })
    .select("stock costPrice price dailySalesAvg expiryInDays isPerishable")
    .lean();

  const avgStock =
    categoryProducts.length > 0
      ? Math.round(
          categoryProducts.reduce((sum, row) => sum + Number(row.stock || 0), 0) /
            categoryProducts.length,
        )
      : 60;
  const avgCostRatioCandidates = categoryProducts
    .filter((row) => Number(row.costPrice) > 0 && Number(row.price) > 0)
    .map((row) => Number(row.costPrice) / Number(row.price || 1));
  const avgCostRatio =
    avgCostRatioCandidates.length > 0
      ? avgCostRatioCandidates.reduce((sum, row) => sum + row, 0) /
        avgCostRatioCandidates.length
      : 0.72;
  const avgDailySales =
    categoryProducts.length > 0
      ? Math.max(
          1,
          Math.round(
            categoryProducts.reduce(
              (sum, row) => sum + Number(row.dailySalesAvg || 0),
              0,
            ) / categoryProducts.length,
          ),
        )
      : 4;
  const avgExpiryWindow =
    categoryProducts
      .map((row) => Number(row.expiryInDays || 0))
      .filter((value) => value > 0)
      .reduce((sum, value, index, arr) => sum + value / arr.length, 0) || 30;

  let historicalDailySales = 0;
  if (sameProduct?.skuId) {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const saleRows = await Sale.find({
      sku_id: sameProduct.skuId,
      date: { $gte: sevenDaysAgo },
    }).lean();
    const totalUnits = saleRows.reduce(
      (sum, row) => sum + Number(row.quantity_sold || 0),
      0,
    );
    historicalDailySales = totalUnits > 0 ? totalUnits / 7 : 0;
  }

  const expiryDateInput =
    input.expiryDate ||
    input.expiry_date ||
    existingProduct?.expiryDate ||
    sameProduct?.expiryDate ||
    null;
  const expiryDate = expiryDateInput ? new Date(expiryDateInput) : null;
  const today = new Date();
  const derivedExpiryInDays =
    expiryDate && !Number.isNaN(expiryDate.getTime())
      ? Math.max(0, Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24)))
      : null;

  return {
    stock:
      existingProduct?.stock ??
      sameProduct?.stock ??
      Math.max(12, avgStock),
    stockSource:
      existingProduct?.stock != null || sameProduct?.stock != null
        ? "Detected from current catalog stock for a matching product."
        : "Estimated from similar products in this category.",
    costPrice:
      existingProduct?.costPrice ??
      sameProduct?.costPrice ??
      Math.max(1, Math.round(Number(price || 0) * avgCostRatio)),
    costSource:
      existingProduct?.costPrice != null || sameProduct?.costPrice != null
        ? "Taken from the matching product already in your catalog."
        : "Estimated from category-level margin patterns and similar products.",
    dailySalesAvg:
      existingProduct?.dailySalesAvg ??
      (historicalDailySales > 0
        ? Math.max(1, Math.round(historicalDailySales))
        : sameProduct?.dailySalesAvg ?? avgDailySales),
    demandSource:
      historicalDailySales > 0
        ? "Calculated from the last 7 days of recorded sales for the matching SKU."
        : sameProduct?.dailySalesAvg
          ? "Taken from the matching product already in your catalog."
          : "Estimated from category demand patterns where no direct history exists.",
    expiryDate:
      expiryDate && !Number.isNaN(expiryDate.getTime())
        ? expiryDate
        : null,
    expiryInDays:
      derivedExpiryInDays ??
      existingProduct?.expiryInDays ??
      sameProduct?.expiryInDays ??
      Math.round(avgExpiryWindow),
    expirySource:
      derivedExpiryInDays != null
        ? "Calculated from the expiry date entered by the admin."
        : sameProduct?.expiryInDays
          ? "Estimated from the same product already present in the catalog."
          : "Estimated from similar products in this category.",
  };
}

export async function buildProductWithAiDefaults(input = {}, existingProduct = null) {
  const name = titleCase(input.name || existingProduct?.name || "Untitled Product");
  const brand = titleCase(input.brand || existingProduct?.brand || "SmartMart");
  const price = Number(input.price ?? existingProduct?.price ?? 0);
  const unit = input.unit || input.sub || existingProduct?.unit || existingProduct?.sub || "1 unit";
  const image = input.image || existingProduct?.image || "";
  const detectedRule = detectCategory(name, brand);
  const resolvedCategory =
    input.cat || existingProduct?.cat || detectedRule.cat || "fruits";
  const categoryRule = getCategoryRule(resolvedCategory) || detectedRule;
  const id =
    Number(input.id ?? existingProduct?.id) ||
    (await getNextProductId());
  const mrp = Math.max(price, Math.round(price * 1.14));
  const disc = Math.max(0, Math.min(60, Math.round(((mrp - price) / Math.max(mrp, 1)) * 100)));
  const signals = await deriveProductSignals({
    name,
    brand,
    category: resolvedCategory,
    price,
    existingProduct,
    input,
  });
  const dailySalesAvg = Math.max(
    1,
    Math.round(
      input.dailySalesAvg ??
        input.daily_sales_avg ??
        signals.dailySalesAvg ??
        (categoryRule.isPerishable ? 8 : 4),
    ),
  );
  const stock = Math.max(
    1,
    Math.round(input.quantity ?? input.stock ?? signals.stock ?? 60),
  );
  const costPrice = Number(
    input.costPrice ??
      input.cost_price ??
      signals.costPrice ??
      Math.max(1, Math.round(price * 0.72)),
  );
  const expiryInDays = Number(
    input.expiryInDays ??
      input.expiry_in_days ??
      signals.expiryInDays ??
      categoryRule.expiryInDays,
  );
  const expiryDate =
    input.expiryDate ||
    input.expiry_date ||
    signals.expiryDate ||
    existingProduct?.expiryDate ||
    null;
  const manufacturingDate =
    input.manufacturingDate ||
    input.manufacturing_date ||
    existingProduct?.manufacturingDate ||
    null;
  const generatedDescription = buildProductDescription(
    name,
    brand,
    resolvedCategory,
    unit,
    input.isPerishable ??
      input.is_perishable ??
      existingProduct?.isPerishable ??
      categoryRule.isPerishable,
  );
  const canReuseExistingDescription =
    existingProduct?.description &&
    existingProduct?.name === name &&
    existingProduct?.brand === brand &&
    existingProduct?.cat === resolvedCategory &&
    (existingProduct?.unit || existingProduct?.sub || "1 unit") === unit;

  return {
    ...input,
    id,
    name,
    brand,
    unit,
    sub: unit,
    price,
    mrp,
    disc,
    cat: resolvedCategory,
    image,
    tags: existingProduct?.tags?.length ? existingProduct.tags : categoryRule.tags,
    description:
      input.description ||
      (canReuseExistingDescription ? existingProduct?.description : "") ||
      generatedDescription,
    stock,
    status: input.status || existingProduct?.status || "active",
    manufacturingDate,
    costPrice,
    dailySalesAvg,
    storageCondition:
      input.storageCondition ||
      input.storage_condition ||
      existingProduct?.storageCondition ||
      categoryRule.storageCondition,
    isPerishable:
      input.isPerishable ??
      input.is_perishable ??
      existingProduct?.isPerishable ??
      categoryRule.isPerishable,
    expiryInDays,
    expiryDate,
    exp: expiryInDays <= 7,
    emoji: existingProduct?.emoji || input.emoji || "📦",
    rating: existingProduct?.rating || 4.5,
    reviews: existingProduct?.reviews || 0,
    aiSuggestions: {
      stock: {
        value: stock,
        reason: signals.stockSource,
      },
      costPrice: {
        value: costPrice,
        reason: signals.costSource,
      },
      dailySalesAvg: {
        value: dailySalesAvg,
        reason: signals.demandSource,
      },
      expiryWindow: {
        value: expiryInDays,
        reason: signals.expirySource,
      },
    },
    aiGenerated: true,
    aiGeneratedAt: new Date(),
  };
}

export function evaluateInventoryOptimization(input = {}) {
  const productName = input.name || input.product_name || "Unknown Product";
  const category = String(input.category || "").toLowerCase();
  const expiryInDays = Number(input.expiry_in_days ?? input.expiryInDays ?? 0);
  const quantity = Number(input.quantity ?? input.stock ?? 0);
  const dailySalesAvg = Number(input.daily_sales_avg ?? input.dailySalesAvg ?? 0);
  const storageCondition = String(input.storage_condition || input.storageCondition || "normal");
  const estimatedSellableUnits = Math.max(0, Math.round(dailySalesAvg * Math.max(expiryInDays, 0)));

  let status = "safe";
  if (expiryInDays <= 0) status = "expired";
  else if (expiryInDays <= 3) status = "critical";
  else if (expiryInDays <= 7) status = "high_risk";
  else if (expiryInDays <= 14) status = "moderate_risk";

  const sellThroughRatio = quantity > 0 ? estimatedSellableUnits / quantity : 1;
  let sellThrough = "high";
  if (sellThroughRatio < 0.5) sellThrough = "low";
  else if (sellThroughRatio < 1) sellThrough = "medium";

  let recommendedAction = "No immediate action";
  if (status === "expired") recommendedAction = "Remove immediately and log waste";
  if (status === "critical") recommendedAction = "Urgent clearance sale or heavy discount";
  if (status === "high_risk") recommendedAction = "Apply discount and promote aggressively";
  if (status === "moderate_risk") recommendedAction = "Monitor and apply light promotion";

  if (category.includes("medicine") && expiryInDays <= 30 && expiryInDays > 0) {
    recommendedAction = "Notify pharmacist / restrict sale near expiry";
  }

  let discountPercent = 0;
  if (status !== "expired") {
    if (status === "critical") discountPercent = 30;
    if (status === "high_risk") discountPercent = 15;
    if (status === "moderate_risk") discountPercent = 5;
    if (sellThrough === "low") discountPercent += 10;
    if (quantity > 100) discountPercent += 5;
    if (storageCondition === "refrigerated" || storageCondition === "frozen") {
      discountPercent += 5;
    }
    discountPercent = Math.min(60, discountPercent);
  }

  const riskFlags = [];
  if (expiryInDays <= 0) riskFlags.push("health_risk");
  if (sellThrough === "low") riskFlags.push("overstock_risk");
  if (quantity > 100 && dailySalesAvg * 7 < quantity) riskFlags.push("waste_risk");

  let priorityLevel = "low";
  if (status === "expired" || (status === "critical" && sellThrough === "low")) {
    priorityLevel = "critical";
  } else if (status === "high_risk") {
    priorityLevel = "high";
  } else if (status === "moderate_risk") {
    priorityLevel = "medium";
  }

  return {
    product_name: productName,
    status,
    sell_through: sellThrough,
    recommended_action: recommendedAction,
    discount_percent: discountPercent,
    estimated_sellable_units: estimatedSellableUnits,
    risk_flags: riskFlags,
    priority_level: priorityLevel,
    reasoning:
      status === "expired"
        ? "Item is past expiry and should not remain available for sale."
        : `Estimated sell-through is ${sellThrough} against current stock with ${Math.max(expiryInDays, 0)} days left.`,
  };
}
