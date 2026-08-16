import mongoose from "mongoose";

const purchaseHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: String,
    shippingAddress: {
      line1: String,
      city: String,
      pincode: String,
    },
    paymentMethod: { type: String, default: "cod" },
    deliveryFee: { type: Number, default: 0 },
    products: [
      {
        productId: Number,
        productName: String,
        category: String,
        price: Number,
        quantity: Number,
        discount: Number,
      },
    ],
    totalAmount: Number,
    totalDiscount: Number,
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "completed", "cancelled"],
      default: "pending",
    },
    visitCount: {
      type: Number,
      default: 1,
    },
    averageSpend: Number,
    lastPurchaseDate: Date,
    purchaseFrequency: String, // frequent, occasional, rare
  },
  { timestamps: true }
);

purchaseHistorySchema.index({ userId: 1, createdAt: -1 });
purchaseHistorySchema.index({ email: 1 });

const PurchaseHistory =
  mongoose.models.PurchaseHistory ||
  mongoose.model("PurchaseHistory", purchaseHistorySchema);

export default PurchaseHistory;
