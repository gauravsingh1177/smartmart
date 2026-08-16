import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import UserState from "../models/UserState.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid auth token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Invalid token user" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
};

router.get("/", authMiddleware, async (req, res) => {
  try {
    const state =
      (await UserState.findOne({ userId: req.user._id })) ||
      (await UserState.create({ userId: req.user._id }));

    res.json({
      cart: Object.fromEntries(state.cart || []),
      wishlist: state.wishlist || [],
      savedForLater: Object.fromEntries(state.savedForLater || []),
      recentlyViewed: state.recentlyViewed || [],
      savedAddresses: state.savedAddresses || [],
      selectedAddressId: state.selectedAddressId || "",
      selectedLocation: state.selectedLocation || null,
      updatedAt: state.updatedAt,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Unable to fetch user state", error: error.message });
  }
});

router.put("/", authMiddleware, async (req, res) => {
  try {
    const inputCart =
      req.body?.cart && typeof req.body.cart === "object" ? req.body.cart : {};
    const inputWishlist = Array.isArray(req.body?.wishlist)
      ? req.body.wishlist
      : [];
    const inputSavedForLater =
      req.body?.savedForLater && typeof req.body.savedForLater === "object"
        ? req.body.savedForLater
        : {};
    const inputRecentlyViewed = Array.isArray(req.body?.recentlyViewed)
      ? req.body.recentlyViewed
      : [];
    const inputSavedAddresses = Array.isArray(req.body?.savedAddresses)
      ? req.body.savedAddresses
      : [];
    const inputSelectedAddressId =
      typeof req.body?.selectedAddressId === "string"
        ? req.body.selectedAddressId
        : "";
    const inputSelectedLocation =
      req.body?.selectedLocation &&
      typeof req.body.selectedLocation === "object"
        ? req.body.selectedLocation
        : null;

    const sanitizedCart = {};
    Object.entries(inputCart).forEach(([id, qty]) => {
      const itemId = Number(id);
      const quantity = Number(qty);
      if (!Number.isNaN(itemId) && Number.isFinite(quantity) && quantity > 0) {
        sanitizedCart[itemId] = Math.floor(quantity);
      }
    });

    const sanitizedWishlist = [
      ...new Set(inputWishlist.map(Number).filter((id) => !Number.isNaN(id))),
    ];
    const sanitizedSavedForLater = {};
    Object.entries(inputSavedForLater).forEach(([id, qty]) => {
      const itemId = Number(id);
      const quantity = Number(qty);
      if (!Number.isNaN(itemId) && Number.isFinite(quantity) && quantity > 0) {
        sanitizedSavedForLater[itemId] = Math.floor(quantity);
      }
    });
    const sanitizedRecentlyViewed = [
      ...new Set(
        inputRecentlyViewed.map(Number).filter((id) => !Number.isNaN(id)),
      ),
    ].slice(0, 20);
    const sanitizedSavedAddresses = inputSavedAddresses
      .map((address) => ({
        id: String(address?.id || ""),
        tag: String(address?.tag || "Other"),
        line1: String(address?.line1 || ""),
        city: String(address?.city || ""),
        pincode: String(address?.pincode || ""),
        landmark: String(address?.landmark || ""),
        receiverName: String(address?.receiverName || ""),
        receiverNumber: String(address?.receiverNumber || ""),
      }))
      .filter((address) => address.id && address.line1);
    const sanitizedSelectedLocation = inputSelectedLocation
      ? {
          name: String(inputSelectedLocation.name || ""),
          lat: Number.isFinite(Number(inputSelectedLocation.lat))
            ? Number(inputSelectedLocation.lat)
            : null,
          lng: Number.isFinite(Number(inputSelectedLocation.lng))
            ? Number(inputSelectedLocation.lng)
            : null,
        }
      : null;

    const state = await UserState.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          cart: sanitizedCart,
          wishlist: sanitizedWishlist,
          savedForLater: sanitizedSavedForLater,
          recentlyViewed: sanitizedRecentlyViewed,
          savedAddresses: sanitizedSavedAddresses,
          selectedAddressId: inputSelectedAddressId,
          selectedLocation: sanitizedSelectedLocation,
        },
      },
      { new: true, upsert: true },
    );

    res.json({
      cart: Object.fromEntries(state.cart || []),
      wishlist: state.wishlist || [],
      savedForLater: Object.fromEntries(state.savedForLater || []),
      recentlyViewed: state.recentlyViewed || [],
      savedAddresses: state.savedAddresses || [],
      selectedAddressId: state.selectedAddressId || "",
      selectedLocation: state.selectedLocation || null,
      updatedAt: state.updatedAt,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Unable to update user state", error: error.message });
  }
});

export default router;
