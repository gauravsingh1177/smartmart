import mongoose from "mongoose";

const userStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    cart: {
      type: Map,
      of: Number,
      default: {},
    },
    wishlist: {
      type: [Number],
      default: [],
    },
    savedForLater: {
      type: Map,
      of: Number,
      default: {},
    },
    recentlyViewed: {
      type: [Number],
      default: [],
    },
    savedAddresses: {
      type: [
        {
          id: { type: String },
          tag: { type: String, default: "Other" },
          line1: { type: String, default: "" },
          city: { type: String, default: "" },
          pincode: { type: String, default: "" },
          landmark: { type: String, default: "" },
          receiverName: { type: String, default: "" },
          receiverNumber: { type: String, default: "" },
        },
      ],
      default: [],
    },
    selectedAddressId: {
      type: String,
      default: "",
    },
    selectedLocation: {
      name: { type: String, default: "" },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
  },
  { timestamps: true },
);

const UserState =
  mongoose.models.UserState || mongoose.model("UserState", userStateSchema);
export default UserState;
