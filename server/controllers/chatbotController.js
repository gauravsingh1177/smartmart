import ChatHistory from "../models/ChatHistory.js";
import {
  generateAdminResponse,
  generateGuestResponse,
  generateUserResponse,
} from "../services/chatbotService.js";
import { isStaffRole } from "../middleware/roles.js";

/**
 * Handle chatbot query from user
 */
export const handleChatbotQuery = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;
    const startedAt = Date.now();

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Message cannot be empty" 
      });
    }

    let response;

    if (isStaffRole(userRole)) {
      response = await generateAdminResponse(message, userId);
    } else {
      response = await generateUserResponse(message, userId);
    }

    await ChatHistory.create({
      userId,
      userRole,
      message,
      response,
      intent: response?.intent || null,
      responseTime: Date.now() - startedAt,
    });

    return res.status(200).json({
      success: true,
      role: userRole,
      query: message,
      response,
    });
  } catch (error) {
    console.error("Chatbot error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Chatbot service error",
      error: error.message 
    });
  }
};

export const handleGuestChatbotQuery = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    const response = await generateGuestResponse(message);

    return res.status(200).json({
      success: true,
      role: "guest",
      query: message,
      response,
    });
  } catch (error) {
    console.error("Guest chatbot error:", error);
    return res.status(500).json({
      success: false,
      message: "Chatbot service error",
      error: error.message,
    });
  }
};

/**
 * Get chat history (optional - for future enhancement)
 */
export const getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const history = await ChatHistory.find({ userId })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    return res.status(200).json({
      success: true,
      history: history.reverse(),
    });
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: "Error fetching chat history",
      error: error.message 
    });
  }
};
