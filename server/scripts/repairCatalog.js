import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import {
  buildProductWithAiDefaults,
  evaluateInventoryOptimization,
} from "../services/aiEngine.js";

dotenv.config({ path: "./.env" });

const REAL_IMAGE_MAP = {
  "Farm Fresh Broccoli": "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=900&h=900&q=80",
  "Robusta Banana": "https://images.unsplash.com/photo-1571771019784-3ff35f4f4277?auto=format&fit=crop&w=900&h=900&q=80",
  "Red Globe Tomatoes": "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&h=900&q=80",
  "Amul Gold Milk": "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&h=900&q=80",
  "Harvest Gold Brown Bread": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&h=900&q=80",
  "Country Eggs": "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=900&h=900&q=80",
  "Aashirvaad Atta": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&h=900&q=80",
  "India Gate Jeera Rice": "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&h=900&q=80",
  "Fortune Sunlite Oil": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&h=900&q=80",
  "Chicken Curry Cut": "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=900&h=900&q=80",
  "Fresh Water Fish": "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&h=900&q=80",
  "Classic Salted Chips": "https://images.unsplash.com/photo-1566479179810-9a6206f8c4f4?auto=format&fit=crop&w=900&h=900&q=80",
  "Mad Angles Peri Peri": "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&h=900&q=80",
  "Uncle Chips Spicy Treat": "https://images.unsplash.com/photo-1566479179810-9a6206f8c4f4?auto=format&fit=crop&w=900&h=900&q=80",
  "Kissan Tomato Ketchup": "https://images.unsplash.com/photo-1470119693884-47d3a1d1f180?auto=format&fit=crop&w=900&h=900&q=80",
  "Kellogg's Corn Flakes": "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=900&h=900&q=80",
  "Minute Maid Orange": "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&h=900&q=80",
  "Tata Tea Gold": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&h=900&q=80",
  "Cold Coffee Can": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&h=900&q=80",
  "Frozen French Fries": "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=900&h=900&q=80",
  "Vanilla Ice Cream": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&h=900&q=80",
  "Mr. Muscle Kitchen Cleaner": "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&h=900&q=80",
  "Harpic Toilet Cleaner": "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&h=900&q=80",
  "Beco Floor Cleaner": "https://images.unsplash.com/photo-1583947582886-f40ec95dd752?auto=format&fit=crop&w=900&h=900&q=80",
  "Dettol Foaming Handwash": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&h=900&q=80",
  "Pears Bathing Soap": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&h=900&q=80",
  "Yardley Talcum Powder": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&h=900&q=80",
  "Surf Excel Matic Liquid": "https://images.unsplash.com/photo-1583947582886-f40ec95dd752?auto=format&fit=crop&w=900&h=900&q=80",
  "Rin Matic Detergent": "https://images.unsplash.com/photo-1583947582886-f40ec95dd752?auto=format&fit=crop&w=900&h=900&q=80",
  "Wheel Detergent Powder": "https://images.unsplash.com/photo-1583947582886-f40ec95dd752?auto=format&fit=crop&w=900&h=900&q=80",
  "Pampers Baby Wipes": "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&h=900&q=80",
  "Cerelac Wheat Apple": "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&h=900&q=80",
  potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&h=900&q=80",
  Facewash: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&h=900&q=80",
  Shoe: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&h=900&q=80",
  shirt: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&h=900&q=80",
  Shirt: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&h=900&q=80",
  "Avocado Hass": "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&h=900&q=80",
  "Kiwi Green": "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&h=900&q=80",
  "Alphonso Mango": "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&h=900&q=80",
  "Watermelon Kiran": "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=900&h=900&q=80",
  "Baby Corn Pack": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&h=900&q=80",
  "Fresh Paneer Cubes": "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&h=900&q=80",
  "Cheese Slices Pack": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&h=900&q=80",
  "Toor Dal Premium": "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&h=900&q=80",
  "Moong Dal": "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&h=900&q=80",
  "Rock Salt": "https://images.unsplash.com/photo-1518110925495-5fe2cb6f2b1c?auto=format&fit=crop&w=900&h=900&q=80",
  "Sulphur Free Sugar": "https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=900&h=900&q=80",
  "Cream Biscuits": "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&h=900&q=80",
  "Salted Crackers": "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&h=900&q=80",
  "Instant Masala Noodles": "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=900&h=900&q=80",
  "Peanut Butter Spread": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=900&h=900&q=80",
  "Sparkling Lemon Drink": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&h=900&q=80",
  "Mango Juice Bottle": "https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=900&h=900&q=80",
  "Cola Soft Drink": "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=900&h=900&q=80",
  "Energy Drink Can": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&h=900&q=80",
  "Glass Cleaner Spray": "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=900&h=900&q=80",
  "Shampoo Bottle": "https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?auto=format&fit=crop&w=900&h=900&q=80",
  "Toothpaste Tube": "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=900&h=900&q=80",
  "Floor Mop Refill": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&h=900&q=80",
  "Burger Buns": "https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=900&h=900&q=80",
  "Frozen Garlic Bread": "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=900&h=900&q=80",
};

const REAL_IMAGE_FALLBACKS = [
  { keys: ["broccoli", "vegetable", "spinach", "mint", "coriander", "leaf", "herb"], url: REAL_IMAGE_MAP["Farm Fresh Broccoli"] },
  { keys: ["banana", "fruit", "mango", "melon", "orange", "grapes", "apple", "kiwi", "avocado", "guava", "watermelon"], url: REAL_IMAGE_MAP["Robusta Banana"] },
  { keys: ["milk", "curd", "yogurt"], url: REAL_IMAGE_MAP["Amul Gold Milk"] },
  { keys: ["bread", "bun", "croissant"], url: REAL_IMAGE_MAP["Harvest Gold Brown Bread"] },
  { keys: ["egg"], url: REAL_IMAGE_MAP["Country Eggs"] },
  { keys: ["atta", "flour"], url: REAL_IMAGE_MAP["Aashirvaad Atta"] },
  { keys: ["rice"], url: REAL_IMAGE_MAP["India Gate Jeera Rice"] },
  { keys: ["oil", "ghee"], url: REAL_IMAGE_MAP["Fortune Sunlite Oil"] },
  { keys: ["fish", "prawn", "seafood"], url: REAL_IMAGE_MAP["Fresh Water Fish"] },
  { keys: ["chicken", "mutton", "meat"], url: REAL_IMAGE_MAP["Chicken Curry Cut"] },
  { keys: ["chips", "cookie", "biscuit", "cracker", "namkeen", "noodle", "snack"], url: REAL_IMAGE_MAP["Classic Salted Chips"] },
  { keys: ["ketchup", "jam", "sauce", "tomato"], url: REAL_IMAGE_MAP["Kissan Tomato Ketchup"] },
  { keys: ["cereal", "oats", "nuts", "trail mix", "breakfast"], url: REAL_IMAGE_MAP["Kellogg's Corn Flakes"] },
  { keys: ["coffee", "mocha", "latte", "cafe"], url: REAL_IMAGE_MAP["Cold Coffee Can"] },
  { keys: ["tea"], url: REAL_IMAGE_MAP["Tata Tea Gold"] },
  { keys: ["juice", "drink", "cola", "energy", "sparkling"], url: REAL_IMAGE_MAP["Minute Maid Orange"] },
  { keys: ["frozen", "fries", "ice cream", "cone", "dessert", "momos"], url: REAL_IMAGE_MAP["Vanilla Ice Cream"] },
  { keys: ["cleaner", "dishwash", "toilet", "floor", "mop"], url: REAL_IMAGE_MAP["Mr. Muscle Kitchen Cleaner"] },
  { keys: ["shampoo", "soap", "toothpaste", "handwash", "beauty", "lotion"], url: REAL_IMAGE_MAP["Dettol Foaming Handwash"] },
  { keys: ["baby", "diaper", "wipes"], url: REAL_IMAGE_MAP["Pampers Baby Wipes"] },
  { keys: ["laundry", "detergent", "softener"], url: REAL_IMAGE_MAP["Surf Excel Matic Liquid"] },
  { keys: ["home", "storage", "lamp", "cushion"], url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["toy", "teddy", "puzzle", "block", "crayon"], url: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["speaker", "charger", "cable", "earbuds", "mouse", "electronics"], url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["phone", "mobile", "tripod", "screen", "case"], url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["fashion", "shirt", "hoodie", "wallet", "cap", "bag", "socks", "sandals"], url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&h=900&q=80" },
];

function realCatalogPhoto(name = "SmartMart", category = "fruits") {
  if (REAL_IMAGE_MAP[name]) {
    return REAL_IMAGE_MAP[name];
  }
  const haystack = `${name} ${category}`.toLowerCase();
  const match = REAL_IMAGE_FALLBACKS.find((item) =>
    item.keys.some((key) => haystack.includes(key)),
  );
  return (
    match?.url ||
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&h=900&q=80"
  );
}

const REPAIR_OVERRIDES = {
  "Chicken Drumsticks": {
    cat: "meat",
    tags: ["protein", "chicken", "fresh"],
  },
  "Fresh Prawns": {
    cat: "meat",
    tags: ["seafood", "fresh", "premium"],
  },
  "Greek Yogurt Cup": {
    cat: "dairy",
    tags: ["curd", "yogurt", "daily essentials"],
  },
  "Country Eggs": {
    cat: "dairy",
    tags: ["eggs", "protein", "daily essentials"],
  },
  "Salted Butter Block": {
    cat: "dairy",
    tags: ["butter", "daily essentials"],
  },
  "Trail Mix Nuts": {
    cat: "breakfast",
    tags: ["dry fruits", "nuts", "premium"],
  },
  "Mixed Fruit Jam": {
    cat: "breakfast",
    tags: ["jam", "spread", "sauces"],
  },
  "Chocolate Cookies": {
    cat: "snacks",
    tags: ["biscuits", "cookies", "bestseller"],
  },
  "Masala Namkeen Mix": {
    cat: "snacks",
    tags: ["namkeen", "snacks", "spicy"],
  },
  "Sparkling Lemon Drink": {
    cat: "beverages",
    tags: ["energy", "soft drink", "refreshing"],
  },
  "Mango Juice Bottle": {
    cat: "beverages",
    tags: ["juice", "drink", "refreshing"],
  },
  "Frozen Veg Momos": {
    cat: "frozen",
    tags: ["frozen", "snack", "momos"],
  },
  "Choco Ice Cream Cone": {
    cat: "frozen",
    tags: ["ice cream", "dessert", "frozen"],
  },
  "Dishwash Liquid": {
    cat: "household",
    tags: ["utility", "dishwash", "cleaning"],
  },
  "Harpic Toilet Cleaner": {
    cat: "household",
    tags: ["utility", "toilet cleaner", "cleaning"],
  },
  "Beco Floor Cleaner": {
    cat: "household",
    tags: ["utility", "floor cleaner", "cleaning"],
  },
  "Glass Cleaner Spray": {
    cat: "household",
    tags: ["utility", "glass cleaner", "cleaning"],
  },
  "Shampoo Bottle": {
    cat: "personal",
    tags: ["self care", "shampoo", "hair care"],
  },
  "Toothpaste Tube": {
    cat: "personal",
    tags: ["self care", "toothpaste", "oral care"],
  },
  "Baby Diaper Pants": {
    cat: "baby",
    tags: ["baby care", "diapers", "bestseller"],
  },
  "Baby Lotion Bottle": {
    cat: "baby",
    tags: ["baby care", "lotion", "gentle"],
  },
  "Laundry Softener": {
    cat: "laundry",
    tags: ["utility", "laundry", "softener"],
  },
  "Floor Mop Refill": {
    cat: "laundry",
    tags: ["utility", "mop", "cleaning"],
  },
  "Iced Mocha Cup": {
    cat: "beverages",
    tags: ["coffee", "cafe", "refreshing"],
  },
  "Cheese Croissant": {
    cat: "breakfast",
    tags: ["bread", "croissant", "breakfast"],
  },
  potato: {
    cat: "fruits",
    tags: ["fresh", "vegetable"],
  },
  Facewash: {
    cat: "beauty",
    tags: ["skincare", "face wash"],
  },
  Shoe: {
    cat: "fashion",
    tags: ["footwear", "daily"],
  },
  shirt: {
    cat: "fashion",
    tags: ["apparel", "daily"],
  },
  Shirt: {
    cat: "fashion",
    tags: ["apparel", "daily"],
  },
};

const EXTRA_PRODUCTS = [
  { name: "Avocado Hass", brand: "FreshNest", price: 139, unit: "2 pcs", cat: "fruits", tags: ["premium", "exotics"], description: "Creamy imported avocados for salads and toast." },
  { name: "Kiwi Green", brand: "FreshNest", price: 119, unit: "3 pcs", cat: "fruits", tags: ["premium", "exotics"], description: "Tangy kiwi fruits packed with vitamin C." },
  { name: "Alphonso Mango", brand: "Ratnagiri Farms", price: 249, unit: "3 pcs", cat: "fruits", tags: ["fresh", "mango"], description: "Sweet Alphonso mangoes with rich aroma and pulp." },
  { name: "Watermelon Kiran", brand: "Local Farm", price: 89, unit: "1 pc", cat: "fruits", tags: ["fresh", "melon"], description: "Juicy summer watermelon for cooling fruit bowls." },
  { name: "Organic Spinach", brand: "FreshNest", price: 42, unit: "200 g", cat: "fruits", tags: ["organic", "leafy"], description: "Tender organic spinach leaves for soups and sabzi." },
  { name: "Mint Leaves", brand: "FreshNest", price: 18, unit: "100 g", cat: "fruits", tags: ["fresh", "leafy", "herb"], description: "Fresh mint leaves for chutney and garnishing." },
  { name: "Coriander Leaves", brand: "FreshNest", price: 15, unit: "100 g", cat: "fruits", tags: ["fresh", "leafy", "herb"], description: "Aromatic coriander bunch for everyday cooking." },
  { name: "Baby Corn Pack", brand: "FreshNest", price: 46, unit: "200 g", cat: "fruits", tags: ["new", "vegetable"], description: "Tender baby corn ideal for stir fry and salads." },
  { name: "Fresh Paneer Cubes", brand: "Amul", price: 95, unit: "200 g", cat: "dairy", tags: ["paneer", "daily essentials"], description: "Soft paneer cubes for curries, wraps, and snacks." },
  { name: "Cheese Slices Pack", brand: "Amul", price: 125, unit: "10 pcs", cat: "dairy", tags: ["paneer", "cheese"], description: "Creamy cheese slices for burgers and sandwiches." },
  { name: "Plain Curd Cup", brand: "Mother Dairy", price: 38, unit: "400 g", cat: "dairy", tags: ["curd", "yogurt"], description: "Fresh set curd cup for meals and raita." },
  { name: "Burger Buns", brand: "Harvest Gold", price: 45, unit: "4 pcs", cat: "dairy", tags: ["bread", "new"], description: "Soft burger buns for quick homemade burgers." },
  { name: "Toor Dal Premium", brand: "Tata Sampann", price: 148, unit: "1 kg", cat: "staples", tags: ["dal", "essentials"], description: "Unpolished toor dal for everyday wholesome meals." },
  { name: "Moong Dal", brand: "Tata Sampann", price: 132, unit: "1 kg", cat: "staples", tags: ["dal", "essentials"], description: "Light and protein-rich moong dal for khichdi and soups." },
  { name: "Rock Salt", brand: "Catch", price: 34, unit: "1 kg", cat: "staples", tags: ["salt", "essentials"], description: "Fine rock salt for cooking and fasting recipes." },
  { name: "Sulphur Free Sugar", brand: "Madhur", price: 58, unit: "1 kg", cat: "staples", tags: ["sugar", "essentials"], description: "Clean white sugar for tea, coffee, and desserts." },
  { name: "Cow Ghee", brand: "Aashirvaad", price: 329, unit: "500 ml", cat: "staples", tags: ["oil", "ghee", "premium"], description: "Rich cow ghee for rotis, sweets, and festive cooking." },
  { name: "Mutton Curry Cut", brand: "TenderCuts", price: 429, unit: "500 g", cat: "meat", tags: ["mutton", "protein"], description: "Fresh mutton curry pieces trimmed and packed hygienically." },
  { name: "Cream Biscuits", brand: "Britannia", price: 35, unit: "120 g", cat: "snacks", tags: ["biscuits", "bestseller"], description: "Crunchy sandwich biscuits with creamy filling." },
  { name: "Salted Crackers", brand: "Sunfeast", price: 42, unit: "150 g", cat: "snacks", tags: ["biscuits", "snacks"], description: "Light salted crackers for tea-time munching." },
  { name: "Instant Masala Noodles", brand: "Maggi", price: 58, unit: "280 g", cat: "snacks", tags: ["namkeen", "noodle"], description: "Classic masala noodles for quick hunger fixes." },
  { name: "Rolled Oats", brand: "Quaker", price: 179, unit: "1 kg", cat: "breakfast", tags: ["cereal", "breakfast"], description: "Rolled oats for porridge, smoothies, and overnight oats." },
  { name: "Peanut Butter Spread", brand: "Pintola", price: 199, unit: "350 g", cat: "breakfast", tags: ["spread", "breakfast"], description: "Protein-rich peanut butter for toast and smoothies." },
  { name: "Cola Soft Drink", brand: "Coca-Cola", price: 40, unit: "750 ml", cat: "beverages", tags: ["soft drink", "refreshing"], description: "Chilled cola soft drink for quick refreshment." },
  { name: "Energy Drink Can", brand: "Red Bull", price: 125, unit: "250 ml", cat: "beverages", tags: ["energy", "drink"], description: "Ready-to-drink energy beverage for an instant lift." },
  { name: "Frozen Garlic Bread", brand: "McCain", price: 149, unit: "300 g", cat: "frozen", tags: ["frozen", "snack"], description: "Cheesy frozen garlic bread for quick oven baking." },
];

async function upsertProduct(seed, getNextId) {
  const existing = await Product.findOne({
    name: new RegExp(`^${seed.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  });
  const payload = {
    ...seed,
    id: existing?.id ?? getNextId(),
    image: realCatalogPhoto(seed.name, seed.cat),
  };
  const aiProduct = await buildProductWithAiDefaults(payload, existing);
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

  const nextValues = {
    ...aiProduct,
    cat: seed.cat,
    tags: seed.tags,
    description: seed.description,
    image: payload.image,
    images: [
      {
        url: payload.image,
        alt: `${seed.name} product visual`,
        priority: 0,
        type: "primary",
      },
    ],
    inventoryInsight,
  };

  if (existing) {
    Object.assign(existing, nextValues);
    await existing.save();
    return "updated";
  }

  await Product.create(nextValues);
  return "created";
}

async function main() {
  await connectDB();

  const products = await Product.find();
  let nextId = products.reduce((max, product) => Math.max(max, Number(product.id || 0)), 0) + 1;
  const getNextId = () => {
    const current = nextId;
    nextId += 1;
    return current;
  };
  let repaired = 0;

  for (const product of products) {
    const override = REPAIR_OVERRIDES[product.name];
    const usesRandomImage =
      !product.image ||
      /^data:/i.test(String(product.image)) ||
      /loremflickr/i.test(String(product.image)) ||
      /picsum/i.test(String(product.image));

    const nextCategory = override?.cat || product.cat;
    const exactImage = REAL_IMAGE_MAP[product.name];
    const nextImage =
      exactImage ||
      (usesRandomImage
        ? realCatalogPhoto(product.name, nextCategory)
        : product.image);
    const nextTags = override?.tags || product.tags || [];
    const nextImages =
      usesRandomImage || !Array.isArray(product.images) || !product.images.length
        ? [
        {
          url: nextImage,
              alt: `${product.name} product visual`,
              priority: 0,
              type: "primary",
            },
          ]
        : product.images;

    const inventoryInsight = evaluateInventoryOptimization({
      name: product.name,
      category: nextCategory,
      expiry_in_days: product.expiryInDays ?? 0,
      quantity: product.stock ?? 0,
      price: product.price ?? 0,
      cost_price: product.costPrice ?? 0,
      daily_sales_avg: product.dailySalesAvg ?? 0,
      storage_condition: product.storageCondition ?? "normal",
      is_perishable: product.isPerishable ?? false,
    });

    const changed =
      usesRandomImage ||
      Boolean(override) ||
      (Boolean(exactImage) && String(product.image) !== String(exactImage)) ||
      JSON.stringify(product.images || []) !== JSON.stringify(nextImages);

    if (changed) {
      product.cat = nextCategory;
      product.tags = nextTags;
      product.image = nextImage;
      product.images = nextImages;
      product.inventoryInsight = inventoryInsight;
      await product.save();
      repaired += 1;
    }
  }

  let created = 0;
  let updated = 0;
  for (const seed of EXTRA_PRODUCTS) {
    const result = await upsertProduct(seed, getNextId);
    if (result === "created") created += 1;
    if (result === "updated") updated += 1;
  }

  const categoryCounts = await Product.aggregate([
    { $group: { _id: "$cat", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  console.log(
    JSON.stringify(
      {
        repaired,
        created,
        updated,
        totalProducts: await Product.countDocuments(),
        randomImageCount: await Product.countDocuments({ image: /loremflickr|picsum/i }),
        categoryCounts,
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
