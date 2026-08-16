import mongoose from "mongoose";

const saleSchema = new mongoose.Schema(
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
    date: {
      type: Date,
      required: true,
      index: true,
    },
    quantity_sold: {
      type: Number,
      required: true,
      min: 0,
    },
    source_order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseHistory",
      default: null,
    },
  },
  { timestamps: true }
);

saleSchema.index({ sku_id: 1, date: -1 });
saleSchema.index({ product_id: 1, date: -1 });

const Sale = mongoose.models.Sale || mongoose.model("Sale", saleSchema);

export default Sale;
