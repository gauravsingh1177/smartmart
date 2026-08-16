import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  fetchPredictions,
  fetchPredictionsBySku,
  triggerPredictions,
} from "../controllers/predictionController.js";
import {
  createBatch,
  fetchInventoryBatches,
  updateBatch,
} from "../controllers/inventoryBatchController.js";
import { isAdminRole } from "../middleware/roles.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";

async function adminMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid auth token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token user" });
    }
    if (!isAdminRole(user.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
}

router.get("/predictions", adminMiddleware, fetchPredictions);
router.get("/predictions/:sku_id", adminMiddleware, fetchPredictionsBySku);
router.post("/run-prediction", adminMiddleware, triggerPredictions);
router.get("/inventory-batches", adminMiddleware, fetchInventoryBatches);
router.post("/inventory-batches", adminMiddleware, createBatch);
router.put("/inventory-batches/:batch_id", adminMiddleware, updateBatch);

export default router;
