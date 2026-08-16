import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";
import {
  buildProductWithAiDefaults,
  evaluateInventoryOptimization,
  inferCategoryRule,
} from "../services/aiEngine.js";

dotenv.config();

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
  fruitsandvegetables: "fruits",
  fruit: "fruits",
  vegetables: "fruits",
  "fruits & vegetables": "fruits",
  grocery: "fruits",
  "dairy, bread & eggs": "dairy",
  "atta, rice, oil & dals": "staples",
  "meat, fish & eggs": "meat",
  "snacks & drinks": "snacks",
  "breakfast & sauces": "breakfast",
  "tea, coffee & more": "beverages",
  home: "home",
  toys: "toys",
  electronics: "electronics",
  mobiles: "mobiles",
  beauty: "beauty",
  fashion: "fashion",
  cafe: "cafe",
};

function normalizeCategory(rawCategory, fallbackCategory) {
  const raw = String(rawCategory || "").trim().toLowerCase();
  if (CANONICAL_CATEGORIES.has(raw)) {
    return raw;
  }

  const compact = raw.replace(/[^a-z]+/g, "");
  return (
    CATEGORY_ALIASES[raw] ||
    CATEGORY_ALIASES[compact] ||
    fallbackCategory ||
    "fruits"
  );
}

function pickBestImage(product) {
  if (typeof product.image === "string" && product.image) {
    return product.image;
  }

  if (Array.isArray(product.images)) {
    const galleryImage = product.images.find((item) => item?.url);
    if (galleryImage?.url) {
      return galleryImage.url;
    }
  }

  return product.image || "";
}

async function main() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI is missing");
  }

  await mongoose.connect(mongoUri);

  const products = await Product.find();
  let updated = 0;

  for (const product of products) {
    const aiDraft = await buildProductWithAiDefaults(product.toObject(), product.toObject());
    const inferredRule = inferCategoryRule(product.name, product.brand);
    const normalizedCategory = inferredRule?.cat || normalizeCategory(product.cat, aiDraft.cat);
    const normalizedImage = pickBestImage(product);
    const normalizedUnit = product.unit || product.sub || aiDraft.unit;
    const inventoryInsight = evaluateInventoryOptimization({
      name: product.name,
      category: normalizedCategory,
      expiry_in_days: product.expiryInDays ?? aiDraft.expiryInDays,
      quantity: product.stock ?? aiDraft.stock,
      price: product.price ?? aiDraft.price,
      cost_price: product.costPrice ?? aiDraft.costPrice,
      daily_sales_avg: product.dailySalesAvg ?? aiDraft.dailySalesAvg,
      storage_condition: product.storageCondition ?? aiDraft.storageCondition,
      is_perishable: product.isPerishable ?? aiDraft.isPerishable,
    });

    const nextValues = {
      cat: normalizedCategory,
      image: normalizedImage,
      unit: normalizedUnit,
      sub: normalizedUnit,
      description: product.description || aiDraft.description,
      tags: product.tags?.length ? product.tags : aiDraft.tags,
      mrp: product.mrp || aiDraft.mrp,
      disc: typeof product.disc === "number" ? product.disc : aiDraft.disc,
      costPrice: product.costPrice ?? aiDraft.costPrice,
      stock: product.stock ?? aiDraft.stock,
      dailySalesAvg: product.dailySalesAvg ?? aiDraft.dailySalesAvg,
      storageCondition: product.storageCondition ?? aiDraft.storageCondition,
      isPerishable: product.isPerishable ?? aiDraft.isPerishable,
      expiryInDays: product.expiryInDays ?? aiDraft.expiryInDays,
      exp: (product.expiryInDays ?? aiDraft.expiryInDays) <= 7,
      inventoryInsight,
    };

    const changed = Object.entries(nextValues).some(([key, value]) => {
      const current = product[key];
      return JSON.stringify(current) !== JSON.stringify(value);
    });

    if (changed) {
      Object.assign(product, nextValues);
      await product.save();
      updated += 1;
    }
  }

  console.log(JSON.stringify({ totalProducts: products.length, updated }, null, 2));
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
