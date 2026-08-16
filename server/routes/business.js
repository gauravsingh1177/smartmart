import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import PurchaseHistory from "../models/PurchaseHistory.js";
import InventoryTransaction from "../models/InventoryTransaction.js";
import { isAdminRole, isStaffRole } from "../middleware/roles.js";
import {
  getSalesAnalytics,
  getRevenueForecast,
  getInventoryDashboard,
  adjustInventory,
  getKMeansSegmentation,
  getDynamicPromotions,
  generateDailyInsights,
  getDecisionCenter,
  getOrderMetrics,
  getDemandForecastDetail,
} from "../services/businessIntelligence.js";
import { getMarketBasketRecommendations } from "../services/recommendationEngine.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Login required" });
  }
  try {
    const decoded = jwt.verify(authHeader.split(" ")[1], JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Invalid token" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
};

const staffMiddleware = (req, res, next) => {
  if (!isStaffRole(req.user?.role)) {
    return res.status(403).json({ message: "Staff access required" });
  }
  next();
};

const adminMiddleware = (req, res, next) => {
  if (!isAdminRole(req.user?.role)) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

router.use(authMiddleware);

router.get("/sales-analytics", staffMiddleware, async (req, res) => {
  try {
    res.json(await getSalesAnalytics());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/revenue-forecast", staffMiddleware, async (req, res) => {
  try {
    res.json(await getRevenueForecast());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/inventory-dashboard", staffMiddleware, async (req, res) => {
  try {
    res.json(await getInventoryDashboard());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/inventory-transactions", staffMiddleware, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const rows = await InventoryTransaction.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/inventory-adjust", adminMiddleware, async (req, res) => {
  try {
    const { productId, quantityChange, reason, type } = req.body || {};
    if (productId == null || quantityChange == null) {
      return res.status(400).json({ message: "productId and quantityChange required" });
    }
    const result = await adjustInventory({
      productId,
      quantityChange,
      reason,
      type,
      userId: req.user._id,
      userEmail: req.user.email,
    });
    res.json({ success: true, ...result });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/customer-clusters", staffMiddleware, async (req, res) => {
  try {
    res.json(await getKMeansSegmentation());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/recommendations/apriori", staffMiddleware, async (req, res) => {
  try {
    res.json(await getMarketBasketRecommendations());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/dynamic-promotions", staffMiddleware, async (req, res) => {
  try {
    res.json(await getDynamicPromotions());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/daily-insights", staffMiddleware, async (req, res) => {
  try {
    res.json(await generateDailyInsights());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/decision-center", staffMiddleware, async (req, res) => {
  try {
    res.json(await getDecisionCenter());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/order-metrics", staffMiddleware, async (req, res) => {
  try {
    res.json(await getOrderMetrics());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/demand-forecast/:productId", staffMiddleware, async (req, res) => {
  try {
    res.json(await getDemandForecastDetail(req.params.productId));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/orders", staffMiddleware, async (req, res) => {
  try {
    const status = req.query.status;
    const filter = status ? { status } : {};
    const orders = await PurchaseHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("userId", "name email")
      .lean();
    res.json(orders);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

const STATUS_FLOW = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  completed: ["delivered"],
  cancelled: [],
};

router.patch("/orders/:orderId/status", adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body || {};
    const order = await PurchaseHistory.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const allowed = STATUS_FLOW[order.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition from ${order.status} to ${status}`,
        allowed,
      });
    }

    order.status = status;
    await order.save();
    res.json(order);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
