import mongoose from "mongoose";

const marketingAutomationSchema = new mongoose.Schema(
  {
    campaignId: {
      type: String,
      unique: true,
      required: true,
    },
    campaignName: String,
    campaignType: {
      type: String,
      enum: [
        "abandoned_cart",
        "personalized_offer",
        "product_recommendation",
        "winback",
        "birthday_offer",
        "milestone",
      ],
      required: true,
    },
    targetSegments: [String], // VIP, frequent_buyer, etc.
    triggerCondition: {
      event: String, // added_to_cart, viewed_product, no_purchase_30d
      parameters: mongoose.Schema.Types.Mixed,
    },
    message: {
      subject: String,
      body: String,
      cta: String, // call to action
      channel: {
        type: String,
        enum: ["email", "sms", "push", "in_app"],
      },
    },
    offer: {
      type: String,
      enum: ["percentage_off", "fixed_discount", "free_shipping", "none"],
    },
    offerValue: Number,
    excludeCriteria: mongoose.Schema.Types.Mixed,
    status: {
      type: String,
      enum: ["draft", "active", "paused", "completed"],
      default: "draft",
    },
    startDate: Date,
    endDate: Date,
    targetAudience: {
      totalUsers: Number,
      sentCount: { type: Number, default: 0 },
      openCount: { type: Number, default: 0 },
      clickCount: { type: Number, default: 0 },
      conversionCount: { type: Number, default: 0 },
    },
    performance: {
      openRate: Number,
      clickRate: Number,
      conversionRate: Number,
      roi: Number,
    },
    sentTo: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        email: String,
        sentDate: Date,
        status: String, // sent, opened, clicked, converted
      },
    ],
  },
  { timestamps: true }
);

marketingAutomationSchema.index({ campaignType: 1, status: 1 });
marketingAutomationSchema.index({ campaignId: 1 });

const MarketingAutomation =
  mongoose.models.MarketingAutomation ||
  mongoose.model("MarketingAutomation", marketingAutomationSchema);

export default MarketingAutomation;
