import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "admin", "super_admin", "store_admin", "manager"],
      default: "user",
    },
    status: {
      type: String,
      enum: ["active", "blocked", "review"],
      default: "active",
    },
    fraudFlag: {
      type: Boolean,
      default: false,
    },
    fraudReason: String,
    blockedAt: Date,
    adminNotes: String,
    phone: String,
    resetToken: String,
    resetTokenExpiry: Date,
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
