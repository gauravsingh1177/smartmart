import mongoose from "mongoose";

const chatHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userRole: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    message: {
      type: String,
      required: true,
    },
    response: {
      type: mongoose.Schema.Types.Mixed, // Can store any response object
      required: true,
    },
    intent: String, // To track what the user was trying to do
    responseTime: Number, // How long the bot took to respond (in ms)
  },
  { timestamps: true }
);

// Index for faster queries
chatHistorySchema.index({ userId: 1, createdAt: -1 });
chatHistorySchema.index({ userRole: 1 });

const ChatHistory =
  mongoose.models.ChatHistory ||
  mongoose.model("ChatHistory", chatHistorySchema);

export default ChatHistory;
