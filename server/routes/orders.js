import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Product from "../models/Product.js";
import PurchaseHistory from "../models/PurchaseHistory.js";
import UserState from "../models/UserState.js";
import {
  recordPurchaseAnalytics,
  rebuildInventoryForecastForProduct,
  rebuildCustomerSegment,
  logSmsDispatch,
} from "../services/aiEngine.js";
import {
  ensureInventoryBatches,
  fulfillInventoryBatches,
  recordSaleForProduct,
  syncBatchStockWithCatalog,
} from "../services/predictionService.js";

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

router.get("/my", authMiddleware, async (req, res) => {
  try {
    const orders = await PurchaseHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch orders", error: error.message });
  }
});

router.post("/checkout", authMiddleware, async (req, res) => {
  try {
    await ensureInventoryBatches();
    const { shippingAddress, paymentMethod = "cod" } = req.body || {};
    const state = await UserState.findOne({ userId: req.user._id });
    const cartObj = state?.cart ? Object.fromEntries(state.cart) : {};
    const entries = Object.entries(cartObj).filter(([, qty]) => Number(qty) > 0);

    if (entries.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const lineItems = [];
    let subtotal = 0;

    for (const [idStr, qtyRaw] of entries) {
      const productId = Number(idStr);
      const qty = Math.floor(Number(qtyRaw));
      if (!Number.isFinite(productId) || qty <= 0) continue;

      const product = await Product.findOne({ id: productId });
      if (!product) {
        return res.status(400).json({ message: `Invalid product in cart: ${productId}` });
      }

      const stock = product.stock != null ? product.stock : 100;
      if (stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${stock}`,
        });
      }

      const unit = product.price;
      subtotal += unit * qty;
      lineItems.push({
        productId,
        productName: product.name,
        category: product.cat,
        price: unit,
        quantity: qty,
        discount: Math.max(0, (product.mrp || unit) - unit) * qty,
      });
    }

    if (lineItems.length === 0) {
      return res.status(400).json({ message: "No valid line items" });
    }

    const deliveryFee = subtotal >= 199 ? 0 : 39;
    const totalAmount = subtotal + deliveryFee;
    const totalDiscount = lineItems.reduce((s, l) => s + (l.discount || 0), 0);

    const updatedProducts = [];
    for (const line of lineItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        { id: line.productId },
        { $inc: { stock: -line.quantity } },
        { new: true }
      );
      if (!updatedProduct) {
        return res
          .status(400)
          .json({ message: `Product not found during checkout: ${line.productId}` });
      }
      updatedProducts.push(updatedProduct);
    }

    const order = await PurchaseHistory.create({
      userId: req.user._id,
      email: req.user.email,
      shippingAddress: shippingAddress || {},
      paymentMethod,
      deliveryFee,
      products: lineItems,
      totalAmount,
      totalDiscount,
      status: "pending",
    });

    await UserState.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          cart: {},
          wishlist: state?.wishlist || [],
          savedForLater: state?.savedForLater || {},
          recentlyViewed: state?.recentlyViewed || [],
        },
      },
      { upsert: true }
    );

    const responseBody = {
      orderId: order._id,
      totalAmount,
      deliveryFee,
      itemCount: lineItems.reduce((s, l) => s + l.quantity, 0),
    };

    res.status(201).json(responseBody);

    void (async () => {
      try {
        for (const line of lineItems) {
          const product =
            updatedProducts.find((item) => item.id === line.productId) ||
            (await Product.findOne({ id: line.productId }));
          if (!product) continue;

          await fulfillInventoryBatches(product, line.quantity);
          await recordPurchaseAnalytics(line.productId, line.quantity, line.price);
          await syncBatchStockWithCatalog(product._id, product.stock ?? 0);
          await rebuildInventoryForecastForProduct(line.productId);
          await recordSaleForProduct({
            product,
            quantity: line.quantity,
            orderId: order._id,
            date: order.createdAt,
          });
        }

        await rebuildCustomerSegment(req.user._id);
        await logSmsDispatch({
          userId: req.user._id,
          email: req.user.email,
          campaignId: "camp-personalized-offers",
          message: `Order #${order._id} confirmed. Total ₹${totalAmount}. Thank you for shopping SmartMart!`,
        });
      } catch (sideEffectError) {
        console.error("Post-checkout AI side-effects failed:", sideEffectError.message);
      }
    })();

    return;
  } catch (error) {
    res.status(500).json({ message: "Checkout failed", error: error.message });
  }
});

export default router;
