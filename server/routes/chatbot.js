import express from "express";
import {
  getChatHistory,
  handleChatbotQuery,
  handleGuestChatbotQuery,
} from "../controllers/chatbotController.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";

// Auth middleware
const authMiddleware = async (req, res, next) => {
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
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
};

// POST /api/chatbot/query - Send a message to the chatbot
router.post("/query", authMiddleware, handleChatbotQuery);

// POST /api/chatbot/guest-query - Guest chatbot without account context
router.post("/guest-query", handleGuestChatbotQuery);

// GET /api/chatbot/history - Get chat history
router.get("/history", authMiddleware, getChatHistory);

export default router;
