import mongoose from "mongoose";

const productAnalyticsSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      unique: true,
      required: true,
    },
    productName: String,
    category: String,
    viewCount: { type: Number, default: 0 },
    clickCount: { type: Number, default: 0 },
    purchaseCount: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 }, // purchases/views
    averageTimeSpent: { type: Number, default: 0 }, // seconds
    bounceRate: { type: Number, default: 0 }, // percentage
    uniqueVisitors: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
    trend: {
      type: String,
      enum: ["trending", "stable", "declining"],
      default: "stable",
    },
    seasonalDemand: String, // high, medium, low
    relatedProducts: [Number], // product IDs often bought together
    lastUpdated: Date,
    weeklyStats: [
      {
        week: Number,
        sales: Number,
        views: Number,
        date: Date,
      },
    ],
    monthlyStats: [
      {
        month: Number,
        year: Number,
        sales: Number,
        views: Number,
        revenue: Number,
      },
    ],
  },
  { timestamps: true }
);

productAnalyticsSchema.index({ productId: 1 });
productAnalyticsSchema.index({ category: 1 });
productAnalyticsSchema.index({ trend: 1 });

const ProductAnalytics =
  mongoose.models.ProductAnalytics ||
  mongoose.model("ProductAnalytics", productAnalyticsSchema);

export default ProductAnalytics;
