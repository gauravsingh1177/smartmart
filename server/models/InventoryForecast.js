import mongoose from "mongoose";

const inventoryForecastSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      unique: true,
      required: true,
    },
    productName: String,
    category: String,
    currentStock: Number,
    reorderLevel: Number,
    forecastedDemand: [
      {
        week: Number,
        predictedSales: Number,
        confidence: Number, // 0-100
        date: Date,
      },
    ],
    stockoutRisk: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },
    recommendedOrder: {
      quantity: Number,
      urgency: String, // immediate, this_week, this_month
      reason: String,
    },
    trend: String, // increasing, decreasing, stable
    seasonalFactor: Number, // 0.8 to 1.2 typical range
    expiryDate: Date,
    daysUntilExpiry: Number,
    wasteRisk: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },
    lastForecastUpdate: Date,
  },
  { timestamps: true }
);

inventoryForecastSchema.index({ productId: 1 });
inventoryForecastSchema.index({ stockoutRisk: 1 });
inventoryForecastSchema.index({ wasteRisk: 1 });

const InventoryForecast =
  mongoose.models.InventoryForecast ||
  mongoose.model("InventoryForecast", inventoryForecastSchema);

export default InventoryForecast;
