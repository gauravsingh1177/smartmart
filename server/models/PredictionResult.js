import mongoose from "mongoose";

const predictionResultSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    sku_id: {
      type: String,
      required: true,
      index: true,
    },
    batch_id: {
      type: String,
      required: true,
      index: true,
    },
    product_name: String,
    category: String,
    days_left: Number,
    avg_daily_sales: Number,
    predicted_daily_demand: Number,
    predicted_sales_till_expiry: Number,
    stock_quantity: Number,
    waste_probability_percent: Number,
    risk_level: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      required: true,
    },
    recommended_action: {
      type: String,
      required: true,
    },
    dashboard: {
      urgency: String,
      alert_message: String,
      model_used: String,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

predictionResultSchema.index({ sku_id: 1, batch_id: 1 }, { unique: true });
predictionResultSchema.index({ risk_level: 1, created_at: -1 });

const PredictionResult =
  mongoose.models.PredictionResult ||
  mongoose.model("PredictionResult", predictionResultSchema);

export default PredictionResult;
