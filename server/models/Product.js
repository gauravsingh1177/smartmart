import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, default: "Product image" },
    priority: { type: Number, default: 0 },
    type: {
      type: String,
      enum: ["primary", "gallery", "hero"],
      default: "gallery",
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    skuId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    brand: { type: String },
    emoji: { type: String },
    cat: { type: String, required: true },
    sub: { type: String },
    unit: { type: String },
    price: { type: Number, required: true },
    mrp: { type: Number },
    costPrice: { type: Number },
    disc: { type: Number, default: 0 },
    exp: { type: Boolean, default: false },
    expiryInDays: { type: Number },
    rating: { type: Number, default: 0 },
    reviews: { type: Number, default: 0 },
    tags: { type: [String], default: [] },
    description: { type: String },
    image: { type: String },
    images: { type: [imageSchema], default: [] },
    stock: { type: Number, default: 100 },
    status: {
      type: String,
      enum: ["active", "draft", "discontinued", "out_of_stock"],
      default: "active",
    },
    manufacturingDate: Date,
    expiryDate: Date,
    dailySalesAvg: { type: Number, default: 0 },
    storageCondition: {
      type: String,
      enum: ["normal", "refrigerated", "frozen"],
      default: "normal",
    },
    isPerishable: { type: Boolean, default: false },
    inventoryInsight: { type: Object, default: null },
    aiGenerated: { type: Boolean, default: false },
    aiGeneratedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
