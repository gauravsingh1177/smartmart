import express from "express";
import CustomerBehavior from "../models/CustomerBehavior.js";
import PurchaseHistory from "../models/PurchaseHistory.js";
import ProductAnalytics from "../models/ProductAnalytics.js";
import CustomerSegment from "../models/CustomerSegment.js";
import InventoryForecast from "../models/InventoryForecast.js";
import MarketingAutomation from "../models/MarketingAutomation.js";
import Product from "../models/Product.js";
import PredictionResult from "../models/PredictionResult.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isAdminRole, isStaffRole } from "../middleware/roles.js";
import {
  updateProductAnalyticsFromBehavior,
  rebuildCustomerSegment,
  rebuildAllInventoryForecasts,
  rebuildAllCustomerSegments,
  ensureDefaultCampaigns,
  buildCustomerExpenseReport,
  evaluateInventoryOptimization,
  runFullAiRefresh,
  applyAdminSuggestion,
  broadcastMarketingCampaign,
} from "../services/aiEngine.js";
import { getDynamicPromotions } from "../services/businessIntelligence.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";

// Middleware to extract user info from token
const extractUserFromToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      req.user = user;
    } catch {
      req.user = null;
    }
  }
  next();
};

router.use(extractUserFromToken);

// 1. TRACK USER BEHAVIOR
router.post("/track-behavior", async (req, res) => {
  try {
    const {
      eventType,
      productId,
      productName,
      category,
      timeSpent,
      scrollDepth,
      deviceType,
      pageUrl,
    } = req.body;

    const pidParsed = productId != null && productId !== "" ? Number(productId) : NaN;
    const safeProductId = Number.isFinite(pidParsed) ? pidParsed : undefined;

    const behavior = await CustomerBehavior.create({
      userId: req.user?._id || null,
      email: req.user?.email,
      eventType,
      ...(safeProductId != null ? { productId: safeProductId } : {}),
      productName,
      category,
      timeSpent,
      scrollDepth,
      deviceType,
      pageUrl,
      ipAddress: req.ip,
      referrer: req.headers.referer,
    });

    if (safeProductId != null) {
      await updateProductAnalyticsFromBehavior(
        eventType,
        safeProductId,
        productName,
        category
      );
    }

    res.json({ success: true, data: behavior });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error tracking behavior", error: error.message });
  }
});

// 2. GET PRODUCT ANALYTICS
router.get("/product-analytics", async (req, res) => {
  try {
    const analytics = await ProductAnalytics.find()
      .sort({ viewCount: -1 })
      .limit(50);
    res.json(analytics);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching analytics", error: error.message });
  }
});

// 3. GET PRODUCT HEATMAP DATA (for dashboard visualization)
router.get("/heatmap", async (req, res) => {
  try {
    let heatmapData = await ProductAnalytics.find()
      .select("productId productName category clickCount viewCount conversionRate")
      .sort({ clickCount: -1 })
      .limit(30);

    if (!heatmapData.length) {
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
        { $sort: { clicks: -1 } },
        { $limit: 30 },
      ]);
      heatmapData = agg.map((row) => ({
        productId: row._id,
        productName: row.name || `Product #${row._id}`,
        category: row.category,
        clickCount: row.clicks,
        viewCount: row.views,
        conversionRate: row.views > 0 ? row.clicks / row.views : 0,
      }));
    }

    const heatmap = heatmapData.map((item) => ({
      productId: item.productId ?? item._id,
      product: item.productName,
      category: item.category,
      clicks: item.clickCount || 0,
      views: item.viewCount || 0,
      conversionRate: item.conversionRate != null ? item.conversionRate : 0,
      hotness:
        (item.clickCount || 0) > 15 ? "hot" : (item.clickCount || 0) > 5 ? "warm" : "cold",
    }));

    res.json(heatmap);
  } catch (error) {
    res.status(500).json({ message: "Error fetching heatmap", error: error.message });
  }
});

// Digital page "movement" heatmap (clicks / views / scrolls by URL)
router.get("/page-digital-heatmap", async (req, res) => {
  try {
    let rows = await CustomerBehavior.aggregate([
      { $match: { pageUrl: { $exists: true, $nin: [null, ""] } } },
      {
        $group: {
          _id: "$pageUrl",
          clicks: { $sum: { $cond: [{ $eq: ["$eventType", "click"] }, 1, 0] } },
          views: { $sum: { $cond: [{ $eq: ["$eventType", "view"] }, 1, 0] } },
          hovers: { $sum: { $cond: [{ $eq: ["$eventType", "hover"] }, 1, 0] } },
          scrolls: { $sum: { $cond: [{ $eq: ["$eventType", "scroll"] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 25 },
    ]);

    if (!rows.length) {
      const fallbackPages = await ProductAnalytics.find()
        .select("category clickCount viewCount")
        .sort({ clickCount: -1, viewCount: -1 })
        .limit(6)
        .lean();

      rows = fallbackPages.map((item, index) => {
        const clicks = item.clickCount || 0;
        const views = item.viewCount || Math.max(clicks * 3, 12);
        const total = clicks + views;
        const label =
          index === 0 ? "/app/home" : `/app/category/${item.category || "general"}`;
        return {
          _id: label,
          clicks,
          views,
          hovers: Math.round(views * 0.4),
          scrolls: Math.round(views * 0.55),
          total,
        };
      });

      if (!rows.length) {
        rows = [
          { _id: "/app/home", clicks: 42, views: 180, hovers: 88, scrolls: 96, total: 222 },
          { _id: "/app/categories", clicks: 26, views: 120, hovers: 52, scrolls: 64, total: 146 },
          { _id: "/app/offers", clicks: 18, views: 84, hovers: 36, scrolls: 40, total: 102 },
          { _id: "/app/orders", clicks: 12, views: 48, hovers: 20, scrolls: 28, total: 72 },
        ];
      }
    }

    res.json(
      rows.map((r) => ({
        pageUrl: r._id,
        clicks: r.clicks,
        views: r.views,
        hovers: r.hovers,
        scrolls: r.scrolls,
        engagement: r.total,
        hotness: r.total > 80 ? "hot" : r.total > 25 ? "warm" : "cold",
      }))
    );
  } catch (error) {
    res.status(500).json({ message: "Error fetching page heatmap", error: error.message });
  }
});

// 4. GET CUSTOMER SEGMENTS
router.get("/customer-segments", async (req, res) => {
  try {
    let segments = await CustomerSegment.find()
      .select(
        "segment segmentScore lifetimeValue purchaseCount email preferredCategories"
      )
      .limit(100);

    if (!segments.length && (await User.countDocuments()) > 0) {
      await rebuildAllCustomerSegments();
      segments = await CustomerSegment.find()
        .select(
          "segment segmentScore lifetimeValue purchaseCount email preferredCategories"
        )
        .limit(100);
    }

    const summary = {
      totalCustomers: segments.length,
      bySegment: {
        VIP: segments.filter((s) => s.segment === "VIP").length,
        frequent_buyer: segments.filter((s) => s.segment === "frequent_buyer")
          .length,
        deal_chaser: segments.filter((s) => s.segment === "deal_chaser").length,
        browser: segments.filter((s) => s.segment === "browser").length,
        at_risk: segments.filter((s) => s.segment === "at_risk").length,
        new: segments.filter((s) => s.segment === "new").length,
        inactive: segments.filter((s) => s.segment === "inactive").length,
      },
      segments,
    };

    res.json(summary);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching segments", error: error.message });
  }
});

// 5. GET INVENTORY FORECASTS
router.get("/inventory-forecasts", async (req, res) => {
  try {
    const riskOrder = { high: 0, medium: 1, low: 2 };
    let forecasts = await InventoryForecast.find()
      .select(
        "productId productName currentStock stockoutRisk wasteRisk recommendedOrder"
      )
      .limit(80)
      .lean();

    if (!forecasts.length && (await Product.countDocuments()) > 0) {
      await rebuildAllInventoryForecasts();
      forecasts = await InventoryForecast.find()
        .select(
          "productId productName currentStock stockoutRisk wasteRisk recommendedOrder"
        )
        .limit(80)
        .lean();
    }

    forecasts = forecasts.sort(
      (a, b) => (riskOrder[a.stockoutRisk] ?? 3) - (riskOrder[b.stockoutRisk] ?? 3)
    ).slice(0, 50);

    const summary = {
      totalProducts: forecasts.length,
      riskSummary: {
        highStockoutRisk: forecasts.filter((f) => f.stockoutRisk === "high")
          .length,
        highWasteRisk: forecasts.filter((f) => f.wasteRisk === "high").length,
      },
      forecasts,
    };

    res.json(summary);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching forecasts", error: error.message });
  }
});

router.post("/inventory-optimization", async (req, res) => {
  try {
    const result = evaluateInventoryOptimization(req.body || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Error evaluating inventory", error: error.message });
  }
});

// 6. GET USER PURCHASE HISTORY
router.get("/purchase-history/:userId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    const { userId } = req.params;
    if (!isAdminRole(req.user.role) && String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const history = await PurchaseHistory.find({
      userId,
    }).sort({ createdAt: -1 });

    const totalSpent = history.reduce((sum, p) => sum + (p.totalAmount || 0), 0);
    const summary = {
      totalPurchases: history.length,
      totalSpent,
      averageOrderValue: history.length ? totalSpent / history.length : 0,
      preferredCategories: [
        ...new Set(
          history.flatMap((p) => (p.products || []).map((pr) => pr.category).filter(Boolean))
        ),
      ],
      history,
    };

    res.json(summary);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching history", error: error.message });
  }
});

// 7. GET PERSONALIZED RECOMMENDATIONS
router.get("/recommendations/:userId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    const { userId } = req.params;
    if (!isAdminRole(req.user.role) && String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    let userSegment = await CustomerSegment.findOne({ userId });
    if (!userSegment) {
      await rebuildCustomerSegment(userId);
      userSegment = await CustomerSegment.findOne({ userId });
    }

    if (!userSegment) {
      return res.json({
        segment: "new",
        recommendedOffers: [],
        nextAction: "Collect more browsing and purchase signals for this customer.",
        preferredCategories: [],
      });
    }

    const recommendations = {
      segment: userSegment.segment,
      recommendedOffers: userSegment.recommendedOffers,
      nextAction: userSegment.nextBestAction,
      preferredCategories: userSegment.preferredCategories,
    };

    res.json(recommendations);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching recommendations", error: error.message });
  }
});

// Customer expense insights + SMS-style summary (admin or self)
router.get("/customer-expense/:userId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    const { userId } = req.params;
    if (!isAdminRole(req.user.role) && String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const report = await buildCustomerExpenseReport(userId);
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: "Error building expense report", error: error.message });
  }
});

router.post("/customer-expense/:userId/generate-report", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    const { userId } = req.params;
    if (!isAdminRole(req.user.role) && String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const {
      reportType = "last_90_days",
      month,
      year,
      channel = "preview",
    } = req.body || {};

    const now = new Date();
    let startDate = null;
    let endDate = now;
    let title = "Customer expense report";

    if (reportType === "monthly" && month && year) {
      startDate = new Date(Number(year), Number(month) - 1, 1);
      endDate = new Date(Number(year), Number(month), 0, 23, 59, 59, 999);
      title = `Expense report for ${startDate.toLocaleString("en-IN", { month: "long" })} ${year}`;
    } else if (reportType === "last_30_days") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 30);
      title = "Expense report for last 30 days";
    } else if (reportType === "last_180_days") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 180);
      title = "Expense report for last 180 days";
    } else {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 90);
      title = "Expense report for last 90 days";
    }

    const history = await PurchaseHistory.find({
      userId,
      createdAt: { $gte: startDate, $lte: endDate },
    })
      .sort({ createdAt: -1 })
      .lean();

    const totalSpent = history.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    const totalDiscount = history.reduce((sum, order) => sum + (order.totalDiscount || 0), 0);
    const categoryTotals = {};
    const monthlyTotals = {};

    history.forEach((order) => {
      const monthKey = new Date(order.createdAt).toISOString().slice(0, 7);
      monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + (order.totalAmount || 0);
      (order.products || []).forEach((line) => {
        const category = line.category || "general";
        categoryTotals[category] =
          (categoryTotals[category] || 0) + (line.price || 0) * (line.quantity || 1);
      });
    });

    const topCategories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category, spend]) => ({ category, spend: Math.round(spend) }));

    const averageOrderValue = history.length ? totalSpent / history.length : 0;
    const user = await User.findById(userId).select("name email phone").lean();

    const previewMessage =
      channel === "email"
        ? `Email preview for ${user?.email || "customer"}: ${title}. Total spend ₹${Math.round(totalSpent)} across ${history.length} orders.`
        : channel === "phone"
          ? `SMS preview for ${user?.phone || "customer phone"}: ${title}. Total spend ₹${Math.round(totalSpent)} across ${history.length} orders.`
          : `${title}: Total spend ₹${Math.round(totalSpent)} across ${history.length} orders.`;

    res.json({
      title,
      reportType,
      channel,
      period: {
        startDate,
        endDate,
      },
      customer: {
        name: user?.name || "Unknown",
        email: user?.email || "Unknown",
        phone: user?.phone || "",
      },
      totals: {
        totalSpent: Math.round(totalSpent),
        totalDiscount: Math.round(totalDiscount),
        totalOrders: history.length,
        averageOrderValue: Math.round(averageOrderValue),
      },
      topCategories,
      monthlyTotals: Object.entries(monthlyTotals).map(([label, value]) => ({
        label,
        value: Math.round(value),
      })),
      recentOrders: history.slice(0, 10),
      previewMessage,
    });
  } catch (error) {
    res.status(500).json({ message: "Error generating expense report", error: error.message });
  }
});

router.get("/admin/product-insight/:productId", async (req, res) => {
  try {
    if (!isAdminRole(req.user?.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }

    const numericId = Number(req.params.productId);
    const product = Number.isFinite(numericId)
      ? await Product.findOne({ id: numericId }).lean()
      : null;

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const analytics = await ProductAnalytics.findOne({ productId: product.id }).lean();
    const predictions = await PredictionResult.find({ product_id: product._id })
      .sort({ created_at: -1 })
      .limit(3)
      .lean();
    const matchingOrders = await PurchaseHistory.find({
      "products.productId": product.id,
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const customerSpend = new Map();
    for (const order of matchingOrders) {
      const key = String(order.userId || order.email || order._id);
      const line = (order.products || []).find((item) => item.productId === product.id);
      if (!line) continue;
      const current = customerSpend.get(key) || {
        userId: order.userId || null,
        email: order.email || "guest",
        orders: 0,
        spend: 0,
        quantity: 0,
        lastPurchaseDate: order.createdAt,
      };
      current.orders += 1;
      current.spend += (line.price || 0) * (line.quantity || 0);
      current.quantity += line.quantity || 0;
      current.lastPurchaseDate = order.createdAt;
      customerSpend.set(key, current);
    }

    const userIds = [...customerSpend.values()]
      .map((item) => item.userId)
      .filter(Boolean);
    const segments = await CustomerSegment.find({ userId: { $in: userIds } }).lean();
    const segmentMap = new Map(segments.map((item) => [String(item.userId), item]));

    const topCustomers = [...customerSpend.values()]
      .map((item) => ({
        ...item,
        segment: item.userId ? segmentMap.get(String(item.userId))?.segment || "unknown" : "guest",
        preferredCategories: item.userId
          ? segmentMap.get(String(item.userId))?.preferredCategories || []
          : [],
      }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    const latestPrediction = predictions[0] || null;
    const conversionRate = analytics?.conversionRate || 0;
    const purchaseCount = analytics?.purchaseCount || 0;
    const clickCount = analytics?.clickCount || 0;
    const viewCount = analytics?.viewCount || 0;

    const suggestions = [];
    if (purchaseCount >= 8 || conversionRate >= 0.08) {
      suggestions.push(
        `Place ${product.name} in the first viewport of the ${product.cat} shelf and add it to homepage recommendation rails.`,
      );
    } else {
      suggestions.push(
        `Increase visibility for ${product.name} with a shelf badge, search boost, and one cross-sell partner from ${product.cat}.`,
      );
    }

    if (latestPrediction?.risk_level === "HIGH") {
      const recommendedDiscount = Math.min(
        45,
        Math.max(18, Math.round((latestPrediction.waste_probability_percent || 25) / 2)),
      );
      suggestions.push(
        `Run a ${recommendedDiscount}% limited-time offer for ${product.name} and pin it in high-intent slots until the risky batch clears.`,
      );
    } else if (product.disc > 0) {
      suggestions.push(
        `Current offer is ${product.disc}% off. Keep it visible in offer collections and pair it with similar ${product.cat} products.`,
      );
    }

    if (topCustomers.length) {
      const targetSegments = [...new Set(topCustomers.map((item) => item.segment))];
      suggestions.push(
        `Target repeat buyers in ${targetSegments.join(", ")} segments with reorder nudges and personalized bundles around ${product.name}.`,
      );
    } else {
      suggestions.push(
        `No repeat-buyer cluster yet. Use this product in discovery surfaces before investing in customer-specific promotions.`,
      );
    }

    res.json({
      product,
      analytics: {
        purchaseCount,
        clickCount,
        viewCount,
        conversionRate,
        trend: analytics?.trend || "stable",
        revenue: analytics?.revenue || 0,
      },
      prediction: latestPrediction,
      topCustomers,
      suggestions,
      placement:
        clickCount > viewCount * 0.08
          ? "Feature near the top of category pages and on the home shelf."
          : "Keep inside category pages, search results, and bundle modules until engagement improves.",
      campaignIdea: topCustomers.length
        ? `Send follow-up offers to ${topCustomers[0].email} and similar buyers with a reorder reminder for ${product.name}.`
        : `Use an introductory offer on ${product.name} to create first-purchase momentum.`,
    });
  } catch (error) {
    res.status(500).json({ message: "Error building product insight", error: error.message });
  }
});

// Admin: rebuild inventory forecasts, segments, default campaigns
router.post("/refresh-ai", async (req, res) => {
  try {
    if (!isAdminRole(req.user?.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    const stats = await runFullAiRefresh();
    res.json({
      success: true,
      message: `AI refreshed: ${stats.inventoryForecasts} forecasts, ${stats.customerSegments} segments, ${stats.campaigns} campaigns, ${stats.productAnalytics} product analytics rows.`,
      stats,
    });
  } catch (error) {
    res.status(500).json({ message: "AI refresh failed", error: error.message });
  }
});

// 8. GET MARKETING CAMPAIGNS (Admin only)
router.get("/marketing-campaigns", async (req, res) => {
  try {
    if (!isAdminRole(req.user?.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }

    await ensureDefaultCampaigns();
    const campaigns = await MarketingAutomation.find().sort({
      createdAt: -1,
    });

    res.json(campaigns);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching campaigns", error: error.message });
  }
});

router.post("/apply-suggestion/:userId", async (req, res) => {
  try {
    if (!isAdminRole(req.user?.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    const result = await applyAdminSuggestion(req.params.userId, req.body || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to apply suggestion" });
  }
});

router.post("/marketing-campaigns/:campaignId/broadcast", async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    const result = await broadcastMarketingCampaign(req.params.campaignId);
    res.json({
      success: true,
      message: `Campaign sent to ${result.sent} customer(s).`,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Broadcast failed" });
  }
});

// 9. CREATE MARKETING CAMPAIGN (Admin only)
router.post("/marketing-campaigns", async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const campaign = await MarketingAutomation.create(req.body);

    res.status(201).json(campaign);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating campaign", error: error.message });
  }
});

// 10. GET CUSTOMER BEHAVIOR STATS
router.get("/behavior-events/:userId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    const { userId } = req.params;
    if (!isAdminRole(req.user.role) && String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const limit = Math.min(Number(req.query.limit) || 40, 100);
    const events = await CustomerBehavior.find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Error fetching behavior events", error: error.message });
  }
});

router.get("/behavior-stats/:userId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Login required" });
    }
    const { userId } = req.params;
    if (!isAdminRole(req.user.role) && String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const behaviors = await CustomerBehavior.find({
      userId,
    });

    const stats = {
      totalInteractions: behaviors.length,
      byType: {
        views: behaviors.filter((b) => b.eventType === "view").length,
        clicks: behaviors.filter((b) => b.eventType === "click").length,
        hovers: behaviors.filter((b) => b.eventType === "hover").length,
        scrolls: behaviors.filter((b) => b.eventType === "scroll").length,
      },
      averageTimeSpent:
        behaviors.reduce((sum, b) => sum + (b.timeSpent || 0), 0) /
          behaviors.length || 0,
      topCategories: [...new Set(behaviors.map((b) => b.category))].slice(0, 5),
      topProducts: [
        ...new Map(
          behaviors
            .filter((b) => b.productId)
            .map((b) => [b.productId, b.productName])
        ).values(),
      ].slice(0, 5),
    };

    res.json(stats);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching behavior stats", error: error.message });
  }
});

// 11. GET DASHBOARD SUMMARY (for admin)
router.get("/dashboard-summary", async (req, res) => {
  try {
    if (!isStaffRole(req.user?.role)) {
      return res.status(403).json({ message: "Staff access required" });
    }

    const catalogProductCount = await Product.countDocuments();
    const trackedSkus = await ProductAnalytics.countDocuments();

    if ((await InventoryForecast.countDocuments()) === 0 && catalogProductCount > 0) {
      await rebuildAllInventoryForecasts();
    }
    if ((await CustomerSegment.countDocuments()) === 0 && (await User.countDocuments()) > 0) {
      await rebuildAllCustomerSegments();
    }
    await ensureDefaultCampaigns();

    const customerCount = await CustomerSegment.countDocuments();
    let topProducts = await ProductAnalytics.find()
      .sort({ purchaseCount: -1, clickCount: -1 })
      .limit(5)
      .lean();

    topProducts = topProducts.map((p) => ({
      ...p,
      productName: p.productName || "Unknown SKU",
      trend: p.trend || "stable",
    }));

    const atRiskCustomers = await CustomerSegment.find({
      churnRisk: true,
    }).limit(10);
    const highStockoutRisk = await InventoryForecast.find({
      stockoutRisk: "high",
    }).limit(10);
    const activeCampaigns = await MarketingAutomation.find({
      status: "active",
    });

    const summary = {
      totalProducts: catalogProductCount,
      trackedSkus,
      totalCustomers: customerCount,
      topProducts,
      atRiskCustomers: atRiskCustomers.length,
      highStockoutRisk: highStockoutRisk.length,
      activeCampaigns: activeCampaigns.length,
      avgConversionRate:
        (await ProductAnalytics.aggregate([
          {
            $group: {
              _id: null,
              avgConversion: { $avg: "$conversionRate" },
            },
          },
        ]))[0]?.avgConversion || 0,
    };

    res.json(summary);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching summary", error: error.message });
  }
});

// Digital store layout / "offer zone" hints from page + product engagement
router.get("/store-layout-suggestions", async (req, res) => {
  try {
    if (!isAdminRole(req.user?.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    let topPages = await CustomerBehavior.aggregate([
      { $match: { pageUrl: { $exists: true, $nin: [null, ""] } } },
      {
        $group: {
          _id: "$pageUrl",
          engagement: { $sum: 1 },
        },
      },
      { $sort: { engagement: -1 } },
      { $limit: 8 },
    ]);

    if (!topPages.length) {
      topPages = [
        { _id: "/app/home", engagement: 120 },
        { _id: "/app/categories", engagement: 64 },
        { _id: "/app/offers", engagement: 48 },
      ];
    }
    const topProducts = await ProductAnalytics.find()
      .sort({ clickCount: -1 })
      .limit(5)
      .select("productId productName category clickCount viewCount")
      .lean();

    const offerIdeas = await getDynamicPromotions();
    const suggestions = [];
    if (topPages[0]?._id) {
      suggestions.push(
        `Place primary promotional banners on "${topPages[0]._id}" — it has the highest digital footfall.`
      );
    }
    if (topProducts[0]?.productName) {
      suggestions.push(
        `Feature "${topProducts[0].productName}" (${topProducts[0].category}) in the first screen — it earns the most clicks.`
      );
    }
    suggestions.push(
      "Cold scroll zones: move bestsellers and limited-time offers above the fold using scroll-depth data from the Heatmap tab."
    );
    suggestions.push(
      "Pair high-traffic categories with cross-sell modules at checkout — AI uses purchase + click affinity from ProductAnalytics."
    );

    res.json({
      topPages,
      topProducts,
      suggestions,
      generatedOffers: (offerIdeas.promotions || []).slice(0, 6),
    });
  } catch (error) {
    res.status(500).json({ message: "Error building layout suggestions", error: error.message });
  }
});

export default router;
