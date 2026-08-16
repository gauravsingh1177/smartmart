import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import { buildProductWithAiDefaults, evaluateInventoryOptimization } from "../services/aiEngine.js";

dotenv.config({ path: "./.env" });

const categoryPhotos = {
  meat: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=900&h=900&q=80",
  dairy: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&h=900&q=80",
  breakfast: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=900&h=900&q=80",
  snacks: "https://images.unsplash.com/photo-1566479179810-9a6206f8c4f4?auto=format&fit=crop&w=900&h=900&q=80",
  beverages: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&h=900&q=80",
  frozen: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&h=900&q=80",
  household: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&h=900&q=80",
  personal: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&h=900&q=80",
  baby: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&h=900&q=80",
  laundry: "https://images.unsplash.com/photo-1583947582886-f40ec95dd752?auto=format&fit=crop&w=900&h=900&q=80",
  cafe: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&h=900&q=80",
};

const extraProducts = [
  { name: "Chicken Drumsticks", brand: "TenderCuts", price: 229, unit: "500 g", image: categoryPhotos.meat, cat: "meat" },
  { name: "Fresh Prawns", brand: "Coastal Catch", price: 349, unit: "250 g", image: categoryPhotos.meat, cat: "meat" },
  { name: "Greek Yogurt Cup", brand: "MilkyFresh", price: 65, unit: "400 g", image: categoryPhotos.dairy, cat: "dairy" },
  { name: "Salted Butter Block", brand: "MilkyFresh", price: 72, unit: "100 g", image: categoryPhotos.dairy, cat: "dairy" },
  { name: "Trail Mix Nuts", brand: "NutriBowl", price: 189, unit: "200 g", image: categoryPhotos.breakfast, cat: "breakfast" },
  { name: "Mixed Fruit Jam", brand: "SpreadJoy", price: 115, unit: "350 g", image: categoryPhotos.breakfast, cat: "breakfast" },
  { name: "Chocolate Cookies", brand: "CrunchBox", price: 49, unit: "120 g", image: categoryPhotos.snacks, cat: "snacks" },
  { name: "Masala Namkeen Mix", brand: "CrunchBox", price: 59, unit: "180 g", image: categoryPhotos.snacks, cat: "snacks" },
  { name: "Sparkling Lemon Drink", brand: "FreshFizz", price: 45, unit: "330 ml", image: categoryPhotos.beverages, cat: "beverages" },
  { name: "Mango Juice Bottle", brand: "FreshFizz", price: 89, unit: "1 L", image: categoryPhotos.beverages, cat: "beverages" },
  { name: "Frozen Veg Momos", brand: "QuickBite", price: 125, unit: "500 g", image: categoryPhotos.frozen, cat: "frozen" },
  { name: "Choco Ice Cream Cone", brand: "CreamBell", price: 55, unit: "1 pc", image: categoryPhotos.frozen, cat: "frozen" },
  { name: "Dishwash Liquid", brand: "CleanDrop", price: 110, unit: "750 ml", image: categoryPhotos.household, cat: "household" },
  { name: "Glass Cleaner Spray", brand: "CleanDrop", price: 145, unit: "500 ml", image: categoryPhotos.household, cat: "household" },
  { name: "Shampoo Bottle", brand: "SoftCare", price: 210, unit: "340 ml", image: categoryPhotos.personal, cat: "personal" },
  { name: "Toothpaste Tube", brand: "SoftCare", price: 95, unit: "150 g", image: categoryPhotos.personal, cat: "personal" },
  { name: "Baby Diaper Pants", brand: "TinyNest", price: 399, unit: "20 pcs", image: categoryPhotos.baby, cat: "baby" },
  { name: "Baby Lotion Bottle", brand: "TinyNest", price: 185, unit: "200 ml", image: categoryPhotos.baby, cat: "baby" },
  { name: "Laundry Softener", brand: "FreshWash", price: 175, unit: "1 L", image: categoryPhotos.laundry, cat: "laundry" },
  { name: "Floor Mop Refill", brand: "FreshWash", price: 149, unit: "1 pc", image: categoryPhotos.laundry, cat: "laundry" },
  { name: "Iced Mocha Cup", brand: "Cafe One", price: 110, unit: "300 ml", image: categoryPhotos.cafe, cat: "cafe" },
  { name: "Cheese Croissant", brand: "Cafe One", price: 95, unit: "1 pc", image: categoryPhotos.cafe, cat: "cafe" },
];

async function main() {
  await connectDB();
  const existing = new Set((await Product.find().select("name").lean()).map((item) => item.name.toLowerCase().trim()));
  let inserted = 0;

  for (const seed of extraProducts) {
    if (existing.has(seed.name.toLowerCase().trim())) {
      continue;
    }

    const aiProduct = await buildProductWithAiDefaults(seed);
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

    await Product.create({
      ...aiProduct,
      inventoryInsight,
    });
    inserted += 1;
  }

  console.log(JSON.stringify({ inserted }, null, 2));
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
