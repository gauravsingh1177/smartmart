import mongoose from "mongoose";

const customerSegmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      required: true,
    },
    email: String,
    segment: {
      type: String,
      enum: [
        "VIP",
        "frequent_buyer",
        "deal_chaser",
        "browser",
        "at_risk",
        "new",
        "inactive",
      ],
      required: true,
    },
    segmentScore: { type: Number, default: 0 }, // 0-100
    lifetimeValue: { type: Number, default: 0 },
    purchaseCount: { type: Number, default: 0 },
    lastPurchaseDate: Date,
    daysSinceLastPurchase: Number,
    averageOrderValue: { type: Number, default: 0 },
    preferredCategories: { type: [String], default: [] },
    churnRisk: { type: Boolean, default: false },
    recommendedOffers: {
      type: [
        new mongoose.Schema(
          {
            offerId: { type: String, default: "" },
            type: { type: String, default: "percentage_off" },
            value: { type: Number, default: 0 },
            relevanceScore: { type: Number, default: 0 },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    nextBestAction: { type: String, default: "" }, // recommended action for marketing
    lastSegmentUpdate: Date,
  },
  { timestamps: true }
);

customerSegmentSchema.index({ userId: 1 });
customerSegmentSchema.index({ segment: 1 });
customerSegmentSchema.index({ email: 1 });

const CustomerSegment =
  mongoose.models.CustomerSegment ||
  mongoose.model("CustomerSegment", customerSegmentSchema);

export default CustomerSegment;
