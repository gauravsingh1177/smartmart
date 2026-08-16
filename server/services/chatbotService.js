import Product from "../models/Product.js";
import User from "../models/User.js";
import UserState from "../models/UserState.js";
import PurchaseHistory from "../models/PurchaseHistory.js";
import CustomerBehavior from "../models/CustomerBehavior.js";
import CustomerSegment from "../models/CustomerSegment.js";
import InventoryForecast from "../models/InventoryForecast.js";
import PredictionResult from "../models/PredictionResult.js";
import ProductAnalytics from "../models/ProductAnalytics.js";
import {
  getDecisionCenter,
  generateDailyInsights,
  getDemandForecastDetail,
  getDynamicPromotions,
} from "./businessIntelligence.js";
import { getMarketBasketRecommendations } from "./recommendationEngine.js";

const USER_QUICK_ACTIONS = [
  "Recommend products for me",
  "Show my recent orders",
  "Find fruits and vegetables",
  "What offers are available?",
];

const GUEST_QUICK_ACTIONS = [
  "Find dairy products",
  "Show grocery offers",
  "Browse categories",
  "Help",
];

const ADMIN_QUICK_ACTIONS = [
  "Show AI decision center",
  "Which products should I reorder today?",
  "Show top performing products",
  "Show business insights today",
  "Show revenue forecast",
  "Find user by email john@example.com",
];

function formatCurrency(value = 0) {
  return `Rs. ${Math.round(Number(value || 0))}`;
}

function titleCase(value = "") {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function normalizeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: titleCase(product.cat || product.category),
    cat: product.cat || product.category,
    price: product.price,
    stock: product.stock,
    unit: product.unit || product.sub,
    image: product.image || product.images?.[0]?.url || "",
    description: product.description ? product.description.slice(0, 130) : "",
  };
}

function responseBase(intent, message, extra = {}) {
  return {
    success: true,
    intent,
    message,
    ...extra,
  };
}

function sumValueMap(value) {
  if (!value) return 0;
  if (value instanceof Map) {
    return Array.from(value.values()).reduce((sum, qty) => sum + Number(qty || 0), 0);
  }
  if (typeof value === "object") {
    return Object.values(value).reduce((sum, qty) => sum + Number(qty || 0), 0);
  }
  return 0;
}

const CATEGORY_ALIASES = {
  "fruits and vegetables": ["fruits", "vegetables", "fresh"],
  fruits: ["fruits", "fresh"],
  vegetables: ["vegetables", "fresh"],
  dairy: ["dairy"],
  snacks: ["snacks"],
  grocery: ["grocery", "breakfast", "masala", "packaged"],
  beauty: ["beauty"],
  electronics: ["electronics"],
  mobiles: ["mobiles"],
  fashion: ["fashion"],
  footwear: ["fashion", "footwear"],
  shoe: ["fashion", "footwear"],
  shoes: ["fashion", "footwear"],
  sneaker: ["fashion", "footwear"],
  sneakers: ["fashion", "footwear"],
  sandal: ["fashion", "footwear"],
  sandals: ["fashion", "footwear"],
  cafe: ["cafe"],
};

function getCategoryAliasMatches(search) {
  const lowered = String(search || "").toLowerCase();
  return Object.entries(CATEGORY_ALIASES)
    .filter(([key]) => lowered.includes(key))
    .flatMap(([, values]) => values);
}

function parseQuery(query) {
  const lowerQuery = String(query || "").toLowerCase();
  const has = (...terms) => terms.some((term) => lowerQuery.includes(term));

  if (has("help", "what can you do", "options")) return "help";
  if (has("my order", "my purchase", "order history", "recent order")) return "orders";
  if (has("recommend", "suggest", "best for me", "popular")) return "recommendations";
  if (has("offer", "discount", "deal", "sale", "coupon")) return "offers";
  if (has("price", "cost", "how much", "rupees")) return "price";
  if (has("stock", "available", "in stock", "out of stock")) return "availability";
  if (has("category", "categories", "browse", "department")) return "categories";
  if (has("decision center", "today's recommendation", "todays recommendation", "ai decision")) return "decision_center";
  if (has("business insight", "daily insight", "insights today")) return "insights";
  if (has("reorder", "restock", "purchase quantity", "should i reorder")) return "restock";
  if (has("profit", "increase revenue", "increase profit", "why did sales")) return "profit";
  if (has("bundle", "bought together", "cross-sell", "market basket", "apriori")) return "bundles";
  if (has("revenue forecast", "forecast revenue", "next week revenue")) return "revenue_forecast";
  if (has("promotion", "bogo", "dynamic offer", "generate offer")) return "promotions";
  if (has("dashboard", "overview", "summary")) return "dashboard";
  if (has("sales", "revenue", "transactions")) return "sales";
  if (has("expiry", "expiring", "near expiry", "high risk", "expire this week")) return "expiry";
  if (has("inventory status", "low stock", "inventory", "stock risk", "causing losses")) return "inventory";
  if (has("top performing", "top product", "best seller", "top selling")) return "top_products";
  if (has("wishlist", "saved for later", "recently viewed", "cart")) return "user_state";
  if (has("user", "customer", "profile", "details", "@")) return "user_detail";
  if (
    has(
      "find",
      "search",
      "show me",
      "show ",
      "looking for",
      "need",
      "want to buy",
      "wanna buy",
      "i want",
      "i need",
      "buy",
      "purchase",
      "get me",
      "get a",
      "order a",
      "shop for",
    )
  ) {
    return "product_search";
  }
  return "general";
}

function cleanSearchTerm(query) {
  return String(query || "")
    .replace(
      /^(i\s+)?(want|would like|wanna)\s+(to\s+)?(buy|get|purchase|order|shop for)\s+/gi,
      "",
    )
    .replace(
      /(find|search|show me|show|looking for|need|price|cost|how much|stock|available|in stock|out of stock|inventory|category|categories|offers|offer|discount|deal|my order|my purchase|recommend|suggest|browse|please|can you|could you|help me|i want to|i need to|want to|get me|get a|order a|shop for|buy|purchase)/gi,
      " ",
    )
    .replace(/\b(a|an|the|some|any|please)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function tryProductSearchFromQuery(query, role = "guest") {
  const term = cleanSearchTerm(query);
  if (term.length < 2) return null;
  const products = await findProductsByTerm(query, 6);
  if (!products.length) return null;
  return handleProductSearch(query, role);
}

async function findProductsByTerm(term, limit = 6) {
  const search = cleanSearchTerm(term);
  const aliasMatches = getCategoryAliasMatches(search);

  if (!search) {
    return Product.find().sort({ reviews: -1, rating: -1 }).limit(limit).lean();
  }

  const results = await Product.find({
    $or: [
      { name: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
      { cat: { $regex: search, $options: "i" } },
      { sub: { $regex: search, $options: "i" } },
      { tags: { $elemMatch: { $regex: search, $options: "i" } } },
      { description: { $regex: search, $options: "i" } },
      ...(aliasMatches.length
        ? aliasMatches.map((value) => ({ cat: { $regex: value, $options: "i" } }))
        : []),
    ],
  })
    .sort({ reviews: -1, rating: -1 })
    .limit(limit)
    .lean();

  if (results.length || !aliasMatches.length) {
    return results;
  }

  return Product.find({ cat: { $in: aliasMatches } })
    .sort({ reviews: -1, rating: -1 })
    .limit(limit)
    .lean();
}

async function handleHelp(role = "guest") {
  if (role === "admin") {
    return responseBase(
      "help",
      "I can summarize sales, inventory, expiry risk, and complete user profiles. Ask for a dashboard snapshot or a user by email.",
      {
        quickActions: ADMIN_QUICK_ACTIONS,
        suggestions: ADMIN_QUICK_ACTIONS,
      },
    );
  }

  const quickActions = role === "guest" ? GUEST_QUICK_ACTIONS : USER_QUICK_ACTIONS;
  const message =
    role === "guest"
      ? "I can help you browse products, categories, prices, and offers before you sign in."
      : "I can help you discover products, check prices, review availability, see offers, and summarize your recent orders.";

  return responseBase("help", message, {
    quickActions,
    suggestions: quickActions,
  });
}

async function handleProductSearch(query, role = "guest") {
  const products = await findProductsByTerm(query, 6);

  if (!products.length) {
    return responseBase(
      "product_search",
      `I could not find a close match for "${cleanSearchTerm(query) || query}". Try dairy, fruits, snacks, beauty, or electronics.`,
      {
        suggestions: ["Find dairy products", "Find fruits", "Find snacks"],
      },
    );
  }

  return responseBase("product_search", `I found ${products.length} matching product(s).`, {
    products: products.map(normalizeProduct),
    suggestions:
      role === "guest"
        ? ["Show grocery offers", "Browse categories"]
        : products.slice(0, 3).map((item) => `Price of ${item.name}`),
  });
}

async function handlePriceQuery(query) {
  const product = (await findProductsByTerm(query, 1))[0];

  if (!product) {
    return responseBase(
      "price",
      "I could not match that product yet. Try a product name or brand.",
    );
  }

  return responseBase("price", `${product.name} is currently available for ${formatCurrency(product.price)}.`, {
    products: [normalizeProduct(product)],
    suggestions: [`Is ${product.name} in stock?`, `Find similar to ${product.name}`],
  });
}

async function handleAvailabilityQuery(query) {
  const product = (await findProductsByTerm(query, 1))[0];

  if (!product) {
    return responseBase("availability", "I could not find that item to check availability.");
  }

  const status =
    Number(product.stock || 0) > 0
      ? `${product.stock} unit(s) available`
      : "currently out of stock";

  return responseBase("availability", `${product.name} is ${status}.`, {
    products: [normalizeProduct(product)],
    suggestions:
      Number(product.stock || 0) > 0
        ? [`Price of ${product.name}`, `Find similar to ${product.name}`]
        : [`Find alternatives to ${product.name}`, "What offers are available?"],
  });
}

async function handleCategoryInfo() {
  const categories = (await Product.distinct("cat")).filter(Boolean).sort();

  return responseBase("categories", "These are the main categories available in SmartMart.", {
    categories: categories.map(titleCase),
    suggestions: categories.slice(0, 5).map((category) => `Find ${titleCase(category)}`),
  });
}

async function handleOffers() {
  const products = await Product.find({ disc: { $gt: 0 } })
    .sort({ disc: -1, reviews: -1 })
    .limit(6)
    .lean();

  if (!products.length) {
    return responseBase("offers", "There are no highlighted offers right now.");
  }

  return responseBase("offers", "Here are some products with active discounts.", {
    products: products.map(normalizeProduct),
    suggestions: ["Browse categories", "Recommend products for me"],
  });
}

async function handleRecommendations(userId) {
  const segment = await CustomerSegment.findOne({ userId }).lean();
  const preferredCategories = segment?.preferredCategories?.filter(Boolean) || [];

  let products = [];

  if (preferredCategories.length) {
    products = await Product.find({ cat: { $in: preferredCategories } })
      .sort({ reviews: -1, rating: -1 })
      .limit(6)
      .lean();
  }

  if (!products.length) {
    products = await Product.find()
      .sort({ reviews: -1, rating: -1 })
      .limit(6)
      .lean();
  }

  const categoryMessage = preferredCategories.length
    ? ` based on your interest in ${preferredCategories.map(titleCase).join(", ")}`
    : "";

  return responseBase("recommendations", `Here are my current recommendations${categoryMessage}.`, {
    products: products.map(normalizeProduct),
    suggestions: ["What offers are available?", "Show my recent orders"],
  });
}

async function handleUserOrders(userId) {
  const orders = await PurchaseHistory.find({ userId }).sort({ createdAt: -1 }).limit(5).lean();

  if (!orders.length) {
    return responseBase(
      "orders",
      "You do not have any placed orders yet. Start by adding items to your cart.",
      {
        suggestions: ["Recommend products for me", "Find fruits and vegetables"],
      },
    );
  }

  const totalSpent = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

  return responseBase(
    "orders",
    `You have ${orders.length} recent order(s) with a combined spend of ${formatCurrency(totalSpent)}.`,
    {
      userData: {
        totalOrders: orders.length,
        totalSpent,
        recentOrders: orders.map((order) => ({
          orderId: String(order._id),
          title: `Order #${String(order._id).slice(-6).toUpperCase()}`,
          totalAmount: order.totalAmount,
          date: order.createdAt,
        })),
      },
      suggestions: ["Recommend products for me", "What offers are available?"],
    },
  );
}

async function handleUserState(userId) {
  const state = await UserState.findOne({ userId }).lean();

  if (!state) {
    return responseBase(
      "user_state",
      "I could not find saved account activity yet. Once you browse and save products, I can summarize it here.",
    );
  }

  return responseBase("user_state", "Here is a quick summary of the customer's saved activity.", {
    userData: {
      wishlistCount: state.wishlist?.length || 0,
      recentlyViewedCount: state.recentlyViewed?.length || 0,
      cartCount: sumValueMap(state.cart),
      savedForLaterCount: sumValueMap(state.savedForLater),
    },
    suggestions: ["Show my recent orders", "Recommend products for me"],
  });
}

function summarizeBehavior(behavior = []) {
  const views = behavior.filter((event) => event.eventType === "view").length;
  const purchases = behavior.filter((event) => event.eventType === "purchase").length;
  const topCategories = Object.entries(
    behavior.reduce((acc, event) => {
      if (event.category) {
        acc[event.category] = (acc[event.category] || 0) + 1;
      }
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([category]) => titleCase(category));

  return { views, purchases, topCategories };
}

async function handleDashboardSummary() {
  const [totalUsers, totalProducts, totalOrders, predictionRows] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    PurchaseHistory.countDocuments(),
    PredictionResult.find().sort({ created_at: -1 }).limit(25).lean(),
  ]);

  const totalRevenueRows = await PurchaseHistory.aggregate([
    { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
  ]);

  return responseBase("dashboard", "Here is the latest SmartMart dashboard summary.", {
    analytics: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenueRows[0]?.totalRevenue || 0,
    },
    predictionSummary: {
      highRisk: predictionRows.filter((item) => item.risk_level === "HIGH").length,
      actionsRequired: predictionRows.length,
    },
    quickActions: [
      "Show inventory status",
      "Show sales summary",
      "Show high expiry risk",
      "Find user by email john@example.com",
    ],
  });
}

async function handleInventoryStatus() {
  const [lowStockProducts, outOfStockProducts, forecasts, predictions] = await Promise.all([
    Product.find({ stock: { $gt: 0, $lt: 10 } }).sort({ stock: 1 }).limit(6).lean(),
    Product.find({ stock: 0 }).sort({ updatedAt: -1 }).limit(6).lean(),
    InventoryForecast.find({ stockoutRisk: "high" }).limit(6).lean(),
    PredictionResult.find({ risk_level: "HIGH" }).sort({ created_at: -1 }).limit(20).lean(),
  ]);

  return responseBase("inventory", "This is the current inventory and stock-risk snapshot.", {
    inventory: {
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      lowStockProducts: lowStockProducts.map(normalizeProduct),
      outOfStockProducts: outOfStockProducts.map(normalizeProduct),
    },
    predictionSummary: {
      highRisk: predictions.length,
      actionsRequired: forecasts.length + predictions.length,
    },
    suggestions: ["Show high expiry risk", "Show dashboard summary", "Show sales summary"],
  });
}

async function handleExpiryRisk() {
  const risky = await PredictionResult.find({ risk_level: "HIGH" })
    .sort({ waste_probability_percent: -1, created_at: -1 })
    .limit(6)
    .lean();

  if (!risky.length) {
    return responseBase("expiry", "There are no high-risk expiry batches right now.");
  }

  return responseBase("expiry", "These products currently need expiry-related attention.", {
    products: risky.map((item) => ({
      id: `${item.sku_id}-${item.batch_id}`,
      name: item.product_name,
      category: titleCase(item.category),
      price: 0,
      stock: item.stock_quantity,
      unit: `${item.days_left} day(s) left`,
      description: `${item.recommended_action}. Waste risk ${item.waste_probability_percent || 0}%`,
    })),
    suggestions: [
      "Which customer should we target for these products?",
      "Show inventory status",
      "Show dashboard summary",
    ],
  });
}

async function handleDecisionCenter() {
  const data = await getDecisionCenter();
  const restockNames = data.todaysRecommendations.restock
    .slice(0, 4)
    .map((r) => r.productName)
    .join(", ");
  const promoNames = data.todaysRecommendations.promotions
    .slice(0, 3)
    .map((p) => `${p.productName}: ${p.offer}`)
    .join("; ");

  return responseBase(
    "decision_center",
    `AI Decision Center for ${data.date}: Revenue forecast ₹${data.revenueForecast.nextWeek} (confidence ${data.revenueForecast.confidence}%). Expected profit ~₹${data.expectedProfit}.`,
    {
      analyticsRows: [
        { label: "Revenue (next week)", value: `₹${data.revenueForecast.nextWeek}` },
        { label: "Expected profit", value: `₹${data.expectedProfit}` },
        { label: "Low stock SKUs", value: data.inventorySummary.lowStock },
        { label: "Pending orders", value: data.orders.pending },
      ],
      quickActions: [
        "Which products should I reorder today?",
        "Show top performing products",
        "Generate dynamic promotions",
        "Show business insights",
      ],
      suggestions: [
        restockNames ? `Restock: ${restockNames}` : "No urgent restock",
        promoNames ? `Promotions: ${promoNames}` : "No promo urgency",
        ...(data.todaysRecommendations.riskAlerts || []).slice(0, 2).map((a) => a.message),
      ],
    },
  );
}

async function handleBusinessInsights() {
  const data = await generateDailyInsights();
  const lines = data.insights.map((i) => i.message).join(" ");
  return responseBase("insights", `Today's AI business insights: ${lines}`, {
    suggestions: data.insights.map((i) => i.message).slice(0, 5),
    analyticsRows: data.insights.map((i) => ({
      label: i.type,
      value: `${i.message} (${i.confidence}% confidence)`,
    })),
  });
}

async function handleRestockQuery(query) {
  const center = await getDecisionCenter();
  const items = center.todaysRecommendations.restock;
  if (!items.length) {
    return responseBase("restock", "No urgent reorder items right now. Inventory levels look balanced.");
  }
  const product = (await findProductsByTerm(query, 1))[0];
  if (product) {
    const detail = await getDemandForecastDetail(product.id);
    return responseBase(
      "restock",
      `${product.name}: current stock ${detail.currentStock}, predicted demand ${detail.predictedDemandNextWeek}/week. Recommended purchase ${detail.recommendedPurchase} units. Confidence ${detail.confidence}%.`,
      {
        products: [normalizeProduct(product)],
        suggestions: detail.reasoning,
      },
    );
  }
  return responseBase(
    "restock",
    `Reorder today: ${items.map((i) => `${i.productName} (${i.quantity} units, ${i.urgency})`).join("; ")}`,
    {
      suggestions: items.map((i) => i.reason).filter(Boolean),
      quickActions: items.slice(0, 3).map((i) => `Restock ${i.productName}`),
    },
  );
}

async function handleProfitQuery() {
  const center = await getDecisionCenter();
  const growth = center.revenueForecast.growthTrend;
  const tips = [
    growth < 0
      ? "Sales decreased — run targeted promotions on slow movers and restock high-demand SKUs."
      : "Revenue is growing — protect margin on top sellers and reduce waste on near-expiry items.",
    `Expected weekly profit ~₹${center.expectedProfit}.`,
    "Focus bundles from market-basket analysis to lift average order value.",
  ];
  return responseBase(
    "profit",
    `Revenue trend: ${growth >= 0 ? "+" : ""}${growth}% week-over-week. Expected profit next week ~₹${center.expectedProfit}.`,
    { suggestions: tips, analyticsRows: center.insights.slice(0, 4).map((i) => ({ label: i.type, value: i.message })) },
  );
}

async function handleBundlesQuery() {
  const data = await getMarketBasketRecommendations();
  if (!data.bundles.length) {
    return responseBase("bundles", "Not enough order history for market-basket rules yet.");
  }
  return responseBase(
    "bundles",
    `Apriori found ${data.ruleCount} association rules. Top: ${data.bundles[0].message}`,
    {
      suggestions: data.bundles.map((b) => b.message).slice(0, 6),
      quickActions: data.crossSell.map((b) => `Bundle ${b.primary} + ${b.recommended}`),
    },
  );
}

async function handleRevenueForecastQuery() {
  const center = await getDecisionCenter();
  return responseBase(
    "revenue_forecast",
    `Expected revenue next week: ₹${center.revenueForecast.nextWeek} (${center.revenueForecast.confidence}% confidence). Next month projection available in AI Decision Center.`,
    {
      analyticsRows: [
        { label: "Next week", value: `₹${center.revenueForecast.nextWeek}` },
        { label: "Growth", value: `${center.revenueForecast.growthTrend}%` },
        { label: "Expected profit", value: `₹${center.expectedProfit}` },
      ],
      suggestions: center.revenueForecast.reasoning,
    },
  );
}

async function handlePromotionsQuery() {
  const data = await getDynamicPromotions();
  if (!data.promotions.length) {
    return responseBase("promotions", "No dynamic promotions needed right now.");
  }
  const top = data.promotions[0];
  return responseBase(
    "promotions",
    `Top AI promotion: ${top.productName} — ${top.offer}. ${top.reason}`,
    {
      suggestions: data.promotions.map((p) => `${p.productName}: ${p.offer} (${p.expectedImpact})`).slice(0, 5),
    },
  );
}

async function handleTopProductsQuery() {
  const top = await Product.find().sort({ reviews: -1, rating: -1 }).limit(6).lean();
  const analytics = await ProductAnalytics.find().sort({ purchaseCount: -1 }).limit(6).lean();
  const names = analytics.length
    ? analytics.map((a) => a.productName)
    : top.map((p) => p.name);
  return responseBase(
    "top_products",
    `Top performing products: ${names.join(", ")}.`,
    { products: top.map(normalizeProduct), suggestions: ["Show sales summary", "Show inventory status"] },
  );
}

async function handleSalesSummary() {
  const orders = await PurchaseHistory.find().sort({ createdAt: -1 }).limit(150).lean();
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const totalItemsSold = orders.reduce(
    (sum, order) =>
      sum +
      (order.products || []).reduce(
        (lineSum, line) => lineSum + Number(line.quantity || 0),
        0,
      ),
    0,
  );

  return responseBase("sales", "Here is the latest sales summary.", {
    sales: {
      totalRevenue,
      totalTransactions: orders.length,
      totalItemsSold,
      averageOrderValue: orders.length ? totalRevenue / orders.length : 0,
    },
    suggestions: ["Show dashboard summary", "Show inventory status", "Find user by email john@example.com"],
  });
}

async function resolveTargetUser(query) {
  const emailMatch = String(query || "").match(/[\w.+-]+@[\w.-]+\.\w+/);
  if (emailMatch) {
    return User.findOne({ email: emailMatch[0].toLowerCase() }).lean();
  }

  const cleaned = String(query || "")
    .replace(/(show|find|get|give|me|details|detail|profile|user|customer|about|for|complete|full)/gi, "")
    .trim();

  if (!cleaned) return null;

  return User.findOne({ name: { $regex: cleaned, $options: "i" } }).lean();
}

function buildAdminActions(targetUser, segment, behaviorSummary, expiryItems) {
  const actions = [];

  if ((segment?.segment || "").toLowerCase() === "vip") {
    actions.push(`Keep ${targetUser.name} in a VIP loyalty segment with early-access offers.`);
  }

  if (segment?.churnRisk) {
    actions.push(`Send a comeback offer to ${targetUser.email} because churn risk is elevated.`);
  }

  if (behaviorSummary.topCategories.length) {
    actions.push(
      `Promote ${behaviorSummary.topCategories[0]} items to ${targetUser.name} because that category has the strongest recent interest.`,
    );
  }

  if (expiryItems.length) {
    actions.push(
      `Use near-expiry bundles in ${expiryItems[0].category || "high-interest"} categories for ${targetUser.name} to reduce waste and lift conversions.`,
    );
  }

  if (!actions.length) {
    actions.push("Keep monitoring this customer and use category-based recommendations to improve conversion.");
  }

  return actions;
}

async function handleAdminUserQuery(query) {
  const targetUser = await resolveTargetUser(query);

  if (!targetUser) {
    return responseBase(
      "user_detail",
      "I could not identify that user. Try using a customer email or a clearer name.",
      {
        suggestions: ["Find user by email john@example.com", "Show dashboard summary"],
      },
    );
  }

  const [orders, state, segment, behavior] = await Promise.all([
    PurchaseHistory.find({ userId: targetUser._id }).sort({ createdAt: -1 }).limit(8).lean(),
    UserState.findOne({ userId: targetUser._id }).lean(),
    CustomerSegment.findOne({ userId: targetUser._id }).lean(),
    CustomerBehavior.find({ userId: targetUser._id }).sort({ timestamp: -1 }).limit(60).lean(),
  ]);

  const totalSpent = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const behaviorSummary = summarizeBehavior(behavior);
  const expiryItems = await PredictionResult.find({
    risk_level: "HIGH",
    category: { $in: (segment?.preferredCategories || behaviorSummary.topCategories).map((value) => String(value).toLowerCase()) },
  })
    .sort({ waste_probability_percent: -1, created_at: -1 })
    .limit(3)
    .lean();

  const actions = buildAdminActions(targetUser, segment, behaviorSummary, expiryItems);

  return responseBase("user_detail", `Here is the profile summary for ${targetUser.name}.`, {
    userData: {
      id: String(targetUser._id),
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
      totalOrders: orders.length,
      totalSpent,
      segment: segment?.segment || "unknown",
      wishlistCount: state?.wishlist?.length || 0,
      recentlyViewedCount: state?.recentlyViewed?.length || 0,
      cartCount: sumValueMap(state?.cart),
      savedForLaterCount: sumValueMap(state?.savedForLater),
      preferredCategories: (segment?.preferredCategories || []).map(titleCase),
      topBehaviorCategories: behaviorSummary.topCategories,
      recentOrders: orders.map((order) => ({
        orderId: String(order._id),
        title: `Order #${String(order._id).slice(-6).toUpperCase()}`,
        totalAmount: order.totalAmount,
        date: order.createdAt,
      })),
    },
    analyticsTitle: "Customer activity",
    analyticsRows: [
      { label: "Page views", value: behaviorSummary.views },
      { label: "Purchases", value: behaviorSummary.purchases },
      { label: "Wishlist items", value: state?.wishlist?.length || 0 },
      { label: "Lifetime value", value: formatCurrency(segment?.lifetimeValue || totalSpent) },
    ],
    suggestions: actions,
    quickActions: [
      "Show sales summary",
      "Show inventory status",
      "Show high expiry risk",
      `Find user by email ${targetUser.email}`,
    ],
  });
}

export async function generateGuestResponse(query) {
  const intent = parseQuery(query);

  switch (intent) {
    case "help":
      return handleHelp("guest");
    case "product_search":
      return handleProductSearch(query, "guest");
    case "price":
      return handlePriceQuery(query);
    case "availability":
      return handleAvailabilityQuery(query);
    case "categories":
      return handleCategoryInfo();
    case "offers":
      return handleOffers();
    default: {
      const productMatch = await tryProductSearchFromQuery(query, "guest");
      if (productMatch) return productMatch;
      return responseBase(
        "general",
        "I can help you browse products, check prices, and see offers. Sign in for order history and personalized recommendations.",
        {
          quickActions: GUEST_QUICK_ACTIONS,
          suggestions: GUEST_QUICK_ACTIONS,
        },
      );
    }
  }
}

export async function generateUserResponse(query, userId) {
  const intent = parseQuery(query);

  switch (intent) {
    case "help":
      return handleHelp("user");
    case "product_search":
      return handleProductSearch(query, "user");
    case "price":
      return handlePriceQuery(query);
    case "availability":
      return handleAvailabilityQuery(query);
    case "categories":
      return handleCategoryInfo();
    case "offers":
      return handleOffers();
    case "recommendations":
      return handleRecommendations(userId);
    case "orders":
      return handleUserOrders(userId);
    case "user_state":
      return handleUserState(userId);
    default: {
      const productMatch = await tryProductSearchFromQuery(query, "user");
      if (productMatch) return productMatch;
      return responseBase(
        "general",
        "I can help with products, prices, categories, offers, recommendations, and your recent orders.",
        {
          suggestions: USER_QUICK_ACTIONS,
          quickActions: USER_QUICK_ACTIONS,
        },
      );
    }
  }
}

export async function generateAdminResponse(query) {
  const intent = parseQuery(query);

  switch (intent) {
    case "help":
      return handleHelp("admin");
    case "inventory":
      return handleInventoryStatus();
    case "expiry":
      return handleExpiryRisk();
    case "sales":
      return handleSalesSummary();
    case "dashboard":
      return handleDashboardSummary();
    case "decision_center":
      return handleDecisionCenter();
    case "insights":
      return handleBusinessInsights();
    case "restock":
      return handleRestockQuery(query);
    case "profit":
      return handleProfitQuery();
    case "bundles":
      return handleBundlesQuery();
    case "revenue_forecast":
      return handleRevenueForecastQuery();
    case "promotions":
      return handlePromotionsQuery();
    case "top_products":
      return handleTopProductsQuery();
    case "user_detail":
      return handleAdminUserQuery(query);
    default:
      if (String(query || "").includes("@")) {
        return handleAdminUserQuery(query);
      }

      return responseBase(
        "general",
        "You can ask for dashboard summary, inventory status, expiry risk, sales summary, or a customer profile by email.",
        {
          quickActions: ADMIN_QUICK_ACTIONS,
          suggestions: ADMIN_QUICK_ACTIONS,
        },
      );
  }
}
