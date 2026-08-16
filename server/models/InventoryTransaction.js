import mongoose from "mongoose";

const inventoryTransactionSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true, index: true },
    productName: String,
    skuId: String,
    type: {
      type: String,
      enum: ["sale", "restock", "adjustment", "return", "waste"],
      required: true,
    },
    quantityBefore: Number,
    quantityChange: Number,
    quantityAfter: Number,
    reason: String,
    referenceId: String,
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    performedByEmail: String,
  },
  { timestamps: true },
);

inventoryTransactionSchema.index({ createdAt: -1 });

const InventoryTransaction =
  mongoose.models.InventoryTransaction ||
  mongoose.model("InventoryTransaction", inventoryTransactionSchema);

export default InventoryTransaction;
