import mongoose from "mongoose";

const inventoryBatchSchema = new mongoose.Schema(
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
      unique: true,
      trim: true,
    },
    manufacturing_date: {
      type: Date,
      required: true,
    },
    expiry_date: {
      type: Date,
      required: true,
      index: true,
    },
    stock_quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    source: {
      type: String,
      enum: ["catalog_sync", "manual", "purchase_adjustment"],
      default: "catalog_sync",
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

inventoryBatchSchema.index({ sku_id: 1, expiry_date: 1 });
inventoryBatchSchema.index({ product_id: 1, expiry_date: 1 });

const InventoryBatch =
  mongoose.models.InventoryBatch ||
  mongoose.model("InventoryBatch", inventoryBatchSchema);

export default InventoryBatch;
