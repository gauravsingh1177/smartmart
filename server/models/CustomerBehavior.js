import mongoose from "mongoose";

const customerBehaviorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
      default: null,
    },
    email: String,
    eventType: {
      type: String,
      enum: ["view", "click", "hover", "scroll", "purchase", "session_end"],
      required: true,
    },
    productId: Number,
    productName: String,
    category: String,
    timeSpent: Number, // seconds
    scrollDepth: Number, // percentage
    deviceType: String, // mobile, desktop, tablet
    pageUrl: String,
    ipAddress: String,
    referrer: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for faster queries
customerBehaviorSchema.index({ userId: 1, timestamp: -1 });
customerBehaviorSchema.index({ productId: 1, timestamp: -1 });
customerBehaviorSchema.index({ eventType: 1, timestamp: -1 });

const CustomerBehavior =
  mongoose.models.CustomerBehavior ||
  mongoose.model("CustomerBehavior", customerBehaviorSchema);

export default CustomerBehavior;
