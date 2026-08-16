import express from "express";
import Product from "../models/Product.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  buildProductWithAiDefaults,
  evaluateInventoryOptimization,
  inferCategoryRule,
  rebuildInventoryForecastForProduct,
} from "../services/aiEngine.js";
import { isAdminRole } from "../middleware/roles.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";
const CANONICAL_CATEGORIES = new Set([
  "fruits",
  "dairy",
  "staples",
  "meat",
  "breakfast",
  "snacks",
  "beverages",
  "frozen",
  "household",
  "personal",
  "laundry",
  "baby",
  "home",
  "toys",
  "electronics",
  "mobiles",
  "beauty",
  "fashion",
  "cafe",
]);

const CATEGORY_ALIASES = {
  fresh: "fruits",
  fruit: "fruits",
  vegetables: "fruits",
  "fruits & vegetables": "fruits",
  "dairy, bread & eggs": "dairy",
  "atta, rice, oil & dals": "staples",
  "meat, fish & eggs": "meat",
  "snacks & drinks": "snacks",
  "breakfast & sauces": "breakfast",
  "tea, coffee & more": "beverages",
};

const normalizeCategory = (value = "") => {
  const raw = String(value).trim().toLowerCase();
  if (CANONICAL_CATEGORIES.has(raw)) return raw;
  const compact = raw.replace(/[^a-z]+/g, "");
  return CATEGORY_ALIASES[raw] || CATEGORY_ALIASES[compact] || raw;
};

const normalizeProductPayload = (payload = {}) => {
  const normalized = { ...payload };
  if ((!normalized.image || String(normalized.image).startsWith("data:")) && normalized.img) {
    normalized.image = normalized.img;
  }
  if (!normalized.description && normalized.desc) normalized.description = normalized.desc;
  if (
    (!normalized.image || String(normalized.image).startsWith("data:")) &&
    Array.isArray(normalized.images)
  ) {
    const preferredImage = normalized.images.find(
      (item) => item?.url && !String(item.url).startsWith("data:")
    );
    if (preferredImage?.url) {
      normalized.image = preferredImage.url;
    }
  }
  if (!normalized.unit && normalized.sub) normalized.unit = normalized.sub;
  if (!normalized.sub && normalized.unit) normalized.sub = normalized.unit;
  if (normalized.cat) {
    normalized.cat = normalizeCategory(normalized.cat);
  } else {
    const inferredCategory = inferCategoryRule(normalized.name, normalized.brand)?.cat;
    if (inferredCategory) {
      normalized.cat = inferredCategory;
    }
  }
  if (normalized.stock != null && normalized.stock !== "") {
    normalized.stock = Number(normalized.stock);
  }
  if (normalized.price != null && normalized.price !== "") {
    normalized.price = Number(normalized.price);
  }
  if (normalized.costPrice != null && normalized.costPrice !== "") {
    normalized.costPrice = Number(normalized.costPrice);
  }
  if (normalized.dailySalesAvg != null && normalized.dailySalesAvg !== "") {
    normalized.dailySalesAvg = Number(normalized.dailySalesAvg);
  }
  if (normalized.expiryInDays != null && normalized.expiryInDays !== "") {
    normalized.expiryInDays = Number(normalized.expiryInDays);
  }
  if (normalized.expiryDate) {
    const parsedExpiry = new Date(normalized.expiryDate);
    normalized.expiryDate = Number.isNaN(parsedExpiry.getTime()) ? null : parsedExpiry;
  }
  if (normalized.manufacturingDate) {
    const parsedManufacturing = new Date(normalized.manufacturingDate);
    normalized.manufacturingDate = Number.isNaN(parsedManufacturing.getTime())
      ? null
      : parsedManufacturing;
  }
  delete normalized.img;
  delete normalized.desc;
  return normalized;
};

const adminMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid auth token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token user" });
    }
    if (!isAdminRole(user.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
};

router.get("/", async (req, res) => {
  try {
    const { cat, search, offers, nearExpiry } = req.query;
    const filter = {};

    if (cat) {
      filter.cat = cat;
    }

    if (offers === "true") {
      filter.disc = { $gt: 0 };
    }

    if (nearExpiry === "true") {
      filter.exp = true;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { name: regex },
        { brand: regex },
        { cat: regex },
        { tags: regex },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products.map((product) => normalizeProductPayload(product.toObject())));
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch products", error: error.message });
  }
});

router.get("/:id(\\d+)", async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(normalizeProductPayload(product.toObject()));
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch product", error: error.message });
  }
});

router.get("/meta/count", async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    res.json({ totalProducts });
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch product count", error: error.message });
  }
});

router.post("/admin/preview", adminMiddleware, async (req, res) => {
  try {
    const previewProduct = await buildProductWithAiDefaults(
      normalizeProductPayload(req.body),
    );
    const inventoryInsight = evaluateInventoryOptimization({
      name: previewProduct.name,
      category: previewProduct.cat,
      expiry_in_days: previewProduct.expiryInDays,
      quantity: previewProduct.stock,
      price: previewProduct.price,
      cost_price: previewProduct.costPrice,
      daily_sales_avg: previewProduct.dailySalesAvg,
      storage_condition: previewProduct.storageCondition,
      is_perishable: previewProduct.isPerishable,
    });

    res.json({
      ...previewProduct,
      inventoryInsight,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to build AI preview", error: error.message });
  }
});

// Admin routes for product management
router.post("/admin", adminMiddleware, async (req, res) => {
  try {
    const productData = normalizeProductPayload(req.body);
    if (!productData.name || !productData.brand || !Number.isFinite(productData.price)) {
      return res.status(400).json({
        message: "Name, brand, and a valid price are required to create a product.",
      });
    }
    const aiProduct = await buildProductWithAiDefaults(productData);
    const inventoryInsight = evaluateInventoryOptimization({
      name: aiProduct.name,
      category: aiProduct.cat,
      expiry_in_days: aiProduct.expiryInDays,
      quantity: aiProduct.stock,
      price: aiProduct.price,
      cost_price: aiProduct.costPrice,
      daily_sales_avg: aiProduct.dailySalesAvg,
      storage_condition: aiProduct.storageCondition,
      is_perishable: aiProduct.isPerishable,
    });
    const product = await Product.create({
      ...aiProduct,
      inventoryInsight,
    });
    await rebuildInventoryForecastForProduct(product.id);
    res.status(201).json(product);
  } catch (error) {
    const duplicateId = error?.code === 11000 && String(error?.message || "").includes(" id_");
    res.status(duplicateId ? 409 : 500).json({
      message: duplicateId
        ? "Product creation collided with an existing product id. Please try again."
        : "Unable to create product",
      error: error.message,
    });
  }
});

router.put("/admin/:id", adminMiddleware, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const existingProduct = await Product.findOne({ id: productId });
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    const nextProduct = await buildProductWithAiDefaults(
      normalizeProductPayload(req.body),
      existingProduct,
    );

    const product = await Product.findOneAndUpdate(
      { id: productId },
      {
        ...nextProduct,
        inventoryInsight: evaluateInventoryOptimization({
          name: nextProduct.name,
          category: nextProduct.cat,
          expiry_in_days: nextProduct.expiryInDays,
          quantity: nextProduct.stock,
          price: nextProduct.price,
          cost_price: nextProduct.costPrice,
          daily_sales_avg: nextProduct.dailySalesAvg,
          storage_condition: nextProduct.storageCondition,
          is_perishable: nextProduct.isPerishable,
        }),
      },
      { new: true }
    );

    await rebuildInventoryForecastForProduct(product.id);
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Unable to update product", error: error.message });
  }
});

router.delete("/admin/:id", adminMiddleware, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const product = await Product.findOneAndDelete({ id: productId });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete product", error: error.message });
  }
});

export default router;
