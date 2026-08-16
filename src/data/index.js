const REAL_IMAGE_FALLBACKS = [
  { keys: ["broccoli", "vegetable", "spinach", "leaf", "mint", "coriander", "herb"], url: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["banana", "fruit", "mango", "melon", "orange", "grapes", "apple", "kiwi", "avocado", "guava"], url: "https://images.unsplash.com/photo-1571771019784-3ff35f4f4277?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["tomato", "ketchup", "sauce", "jam"], url: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["milk", "dairy", "curd", "yogurt"], url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["bread", "bun", "croissant", "bakery"], url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["egg"], url: "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["rice"], url: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["flour", "atta", "grain"], url: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["oil", "ghee"], url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["fish", "seafood", "prawn"], url: "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["chicken", "meat", "mutton"], url: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["chips", "snack", "cookie", "biscuit", "cracker", "namkeen", "noodle"], url: "https://images.unsplash.com/photo-1566479179810-9a6206f8c4f4?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["cereal", "flakes", "oats", "breakfast", "nuts", "trail mix"], url: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["juice", "drink", "sparkling", "cola", "energy"], url: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["tea"], url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["coffee", "mocha", "latte", "cappuccino", "cafe"], url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["frozen", "fries", "momos"], url: "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["ice cream", "cone", "dessert"], url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["cleaner", "dishwash", "toilet", "floor", "household"], url: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["soap", "shampoo", "toothpaste", "handwash", "powder", "beauty"], url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["baby", "diaper", "wipes", "lotion"], url: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["laundry", "detergent", "softener", "mop"], url: "https://images.unsplash.com/photo-1583947582886-f40ec95dd752?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["toy", "teddy", "puzzle", "crayon", "blocks"], url: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["speaker", "charger", "cable", "earbuds", "mouse", "bulb", "electronics"], url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["phone", "mobile", "tripod", "screen", "case"], url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["fashion", "shirt", "hoodie", "wallet", "cap", "bag", "socks", "sandals"], url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&h=900&q=80" },
  { keys: ["home", "storage", "cushion", "lamp", "freshener", "candle"], url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&h=900&q=80" },
];

const lf = (width, height, query) => {
  const lower = String(query || "").toLowerCase();
  const match = REAL_IMAGE_FALLBACKS.find((item) =>
    item.keys.some((key) => lower.includes(key)),
  );
  const url =
    match?.url ||
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&h=900&q=80";
  return `${url}&w=${width}&h=${height}`;
};

export const topNavTabs = [
  { id: "all", label: "All", icon: "🛍️" },
  { id: "cafe", label: "Cafe", icon: "☕" },
  { id: "home", label: "Home", icon: "🏠" },
  { id: "toys", label: "Toys", icon: "🧸" },
  { id: "fresh", label: "Fresh", icon: "🥬" },
  { id: "electronics", label: "Electronics", icon: "🎧" },
  { id: "mobiles", label: "Mobiles", icon: "📱" },
  { id: "beauty", label: "Beauty", icon: "💄" },
  { id: "fashion", label: "Fashion", icon: "👕" },
];

export const categories = [
  { id: "fruits", name: "Fruits & Vegetables", emoji: "🥦", count: 138, color: "#26a95f", bg: "#eef9f1", accent: "#c9f0d8", image: lf(600, 420, "vegetables,grocery", 301) },
  { id: "dairy", name: "Dairy, Bread & Eggs", emoji: "🥛", count: 86, color: "#f3a321", bg: "#fff6e7", accent: "#ffe0a2", image: lf(600, 420, "milk,bread,eggs", 302) },
  { id: "staples", name: "Atta, Rice, Oil & Dals", emoji: "🌾", count: 144, color: "#8b5cf6", bg: "#f4efff", accent: "#ddceff", image: lf(600, 420, "rice,grains,flour", 303) },
  { id: "meat", name: "Meat, Fish & Eggs", emoji: "🥩", count: 54, color: "#ef5a6f", bg: "#fff0f2", accent: "#ffcfd8", image: lf(600, 420, "fish,meat,food", 304) },
  { id: "snacks", name: "Snacks & Drinks", emoji: "🍿", count: 172, color: "#ff5d21", bg: "#fff1ea", accent: "#ffd6c3", image: lf(600, 420, "chips,snacks,food", 305) },
  { id: "breakfast", name: "Breakfast & Sauces", emoji: "🍅", count: 93, color: "#e1573f", bg: "#fff2ee", accent: "#ffd1c7", image: lf(600, 420, "breakfast,cereal,sauce", 306) },
  { id: "beverages", name: "Tea, Coffee & More", emoji: "🧃", count: 109, color: "#0f8db3", bg: "#ecfbff", accent: "#c5f0fa", image: lf(600, 420, "coffee,tea,juice", 307) },
  { id: "frozen", name: "Frozen Food", emoji: "🧊", count: 64, color: "#4f8cff", bg: "#edf3ff", accent: "#d6e4ff", image: lf(600, 420, "ice-cream,frozen-food", 308) },
  { id: "household", name: "Household Cleaning", emoji: "🧹", count: 97, color: "#0e9f8a", bg: "#ecfbf7", accent: "#c4f1e6", image: lf(600, 420, "cleaning,spray,bottle", 309) },
  { id: "personal", name: "Personal Hygiene", emoji: "🧴", count: 102, color: "#ff4f8d", bg: "#fff0f7", accent: "#ffd0e3", image: lf(600, 420, "soap,shampoo,beauty", 310) },
  { id: "laundry", name: "Laundry Care", emoji: "🧺", count: 71, color: "#4b7cff", bg: "#eef3ff", accent: "#d4defd", image: lf(600, 420, "detergent,laundry", 311) },
  { id: "baby", name: "Baby Care", emoji: "👶", count: 58, color: "#ff8a5c", bg: "#fff4ed", accent: "#ffd9c5", image: lf(600, 420, "baby,care", 312) },
];

export const groceryKitchenCategories = [
  { id: "fruits", targetCat: "fruits", name: "Fruits & Vegetables", image: lf(600, 420, "fruits,vegetables,grocery", 401) },
  { id: "dairy", targetCat: "dairy", name: "Dairy, Bread & Eggs", image: lf(600, 420, "dairy,bread,eggs", 402) },
  { id: "staples", targetCat: "staples", name: "Atta, Rice, Oil & Dals", image: lf(600, 420, "atta,rice,oil,dals", 403) },
  { id: "meat", targetCat: "meat", name: "Meat, Fish & Eggs", image: lf(600, 420, "meat,fish,eggs", 404) },
  { id: "masala", targetCat: "breakfast", name: "Masala & Dry Fruits", image: lf(600, 420, "masala,dry-fruits,spices", 405) },
  { id: "breakfast", targetCat: "breakfast", name: "Breakfast & Sauces", image: lf(600, 420, "breakfast,sauces,cereal", 406) },
  { id: "packaged", targetCat: "snacks", name: "Packaged Food", image: lf(600, 420, "packaged-food,noodles,snacks", 407) },
  { id: "cafe", targetCat: "beverages", name: "Zepto Cafe", image: lf(600, 420, "coffee,cafe,croissant", 408) },
  { id: "beverages", targetCat: "beverages", name: "Tea, Coffee & More", image: lf(600, 420, "tea,coffee,beverages", 409) },
  { id: "icecream", targetCat: "frozen", name: "Ice Creams & More", image: lf(600, 420, "ice-cream,dessert,frozen", 410) },
  { id: "frozen", targetCat: "frozen", name: "Frozen Food", image: lf(600, 420, "frozen-food,fries", 411) },
];

export const products = [
  { id: 1, name: "Farm Fresh Broccoli", brand: "FreshNest", sub: "1 pc", price: 49, mrp: 62, emoji: "🥦", cat: "fruits", disc: 21, rating: 4.8, reviews: 3821, tags: ["fresh", "bestseller"], tone: "#eaf9ee", image: lf(420, 420, "broccoli,vegetable", 101) },
  { id: 2, name: "Robusta Banana", brand: "Local Farm", sub: "1 dozen", price: 58, mrp: 70, emoji: "🍌", cat: "fruits", disc: 17, rating: 4.7, reviews: 2540, tags: ["fresh"], tone: "#fff8dc", image: lf(420, 420, "banana,fruit", 102) },
  { id: 3, name: "Red Globe Tomatoes", brand: "Daily Good", sub: "500 g", price: 28, mrp: 38, emoji: "🍅", cat: "fruits", disc: 26, rating: 4.5, reviews: 1140, tags: ["fresh"], tone: "#fff1ef", exp: true, image: lf(420, 420, "tomato,vegetable", 103) },
  { id: 4, name: "Amul Gold Milk", brand: "Amul", sub: "500 ml", price: 34, mrp: 37, emoji: "🥛", cat: "dairy", disc: 8, rating: 4.8, reviews: 6490, tags: ["bestseller"], tone: "#fff8ea", image: lf(420, 420, "milk,carton", 104) },
  { id: 5, name: "Harvest Gold Brown Bread", brand: "Harvest Gold", sub: "400 g", price: 42, mrp: 48, emoji: "🍞", cat: "dairy", disc: 13, rating: 4.6, reviews: 1880, tags: ["new"], tone: "#fff1df", image: lf(420, 420, "bread,loaf", 105) },
  { id: 6, name: "Country Eggs", brand: "Farm Basket", sub: "6 pcs", price: 74, mrp: 82, emoji: "🥚", cat: "dairy", disc: 10, rating: 4.7, reviews: 2015, tags: ["protein"], tone: "#fff8ec", image: lf(420, 420, "eggs,carton", 106) },
  { id: 7, name: "Aashirvaad Atta", brand: "Aashirvaad", sub: "5 kg", price: 269, mrp: 329, emoji: "🌾", cat: "staples", disc: 18, rating: 4.9, reviews: 8120, tags: ["bestseller"], tone: "#faf0df", image: lf(420, 420, "flour,bag", 107) },
  { id: 8, name: "India Gate Jeera Rice", brand: "India Gate", sub: "1 kg", price: 139, mrp: 169, emoji: "🍚", cat: "staples", disc: 18, rating: 4.8, reviews: 5210, tags: ["premium"], tone: "#f6f2ea", image: lf(420, 420, "rice,bag", 108) },
  { id: 9, name: "Fortune Sunlite Oil", brand: "Fortune", sub: "1 L", price: 164, mrp: 195, emoji: "🫗", cat: "staples", disc: 16, rating: 4.7, reviews: 4429, tags: ["essentials"], tone: "#fff8e3", image: lf(420, 420, "cooking-oil,bottle", 109) },
  { id: 10, name: "Chicken Curry Cut", brand: "TenderCuts", sub: "500 g", price: 189, mrp: 225, emoji: "🍗", cat: "meat", disc: 16, rating: 4.6, reviews: 1792, tags: ["fresh"], tone: "#fff1ef", image: lf(420, 420, "chicken,meat", 110) },
  { id: 11, name: "Fresh Water Fish", brand: "Coastal Catch", sub: "1 pack", price: 224, mrp: 270, emoji: "🐟", cat: "meat", disc: 17, rating: 4.5, reviews: 944, tags: ["premium"], tone: "#eef9ff", image: lf(420, 420, "fish,seafood", 111) },
  { id: 12, name: "Classic Salted Chips", brand: "Lay's", sub: "82 g", price: 33, mrp: 48, emoji: "🥔", cat: "snacks", disc: 31, rating: 4.7, reviews: 53400, tags: ["bestseller"], tone: "#fff2df", image: lf(420, 420, "chips,packet", 112) },
  { id: 13, name: "Mad Angles Peri Peri", brand: "Bingo!", sub: "117 g", price: 26, mrp: 50, emoji: "🔺", cat: "snacks", disc: 48, rating: 4.6, reviews: 20200, tags: ["spicy"], tone: "#fff0ea", image: lf(420, 420, "snack,packet", 113) },
  { id: 14, name: "Uncle Chips Spicy Treat", brand: "Uncle Chips", sub: "80 g", price: 35, mrp: 48, emoji: "🥨", cat: "snacks", disc: 27, rating: 4.7, reviews: 8660, tags: ["crunchy"], tone: "#eef8e8", image: lf(420, 420, "potato-chips,packet", 114) },
  { id: 15, name: "Kissan Tomato Ketchup", brand: "Kissan", sub: "500 g", price: 104, mrp: 135, emoji: "🍅", cat: "breakfast", disc: 23, rating: 4.7, reviews: 3180, tags: ["family pack"], tone: "#fff0ef", image: lf(420, 420, "ketchup,bottle", 115) },
  { id: 16, name: "Kellogg's Corn Flakes", brand: "Kellogg's", sub: "475 g", price: 182, mrp: 225, emoji: "🥣", cat: "breakfast", disc: 19, rating: 4.6, reviews: 2404, tags: ["breakfast"], tone: "#fff7e2", image: lf(420, 420, "cereal,box", 116) },
  { id: 17, name: "Minute Maid Orange", brand: "Minute Maid", sub: "1 L", price: 89, mrp: 110, emoji: "🧃", cat: "beverages", disc: 19, rating: 4.5, reviews: 1988, tags: ["refreshing"], tone: "#fff7ea", image: lf(420, 420, "orange-juice,drink", 117) },
  { id: 18, name: "Tata Tea Gold", brand: "Tata", sub: "500 g", price: 188, mrp: 225, emoji: "🍵", cat: "beverages", disc: 16, rating: 4.8, reviews: 3311, tags: ["bestseller"], tone: "#f5f0ea", image: lf(420, 420, "tea,packet", 118) },
  { id: 19, name: "Cold Coffee Can", brand: "Zepto Cafe", sub: "250 ml", price: 65, mrp: 85, emoji: "🥤", cat: "beverages", disc: 24, rating: 4.4, reviews: 870, tags: ["new"], tone: "#f2ece7", image: lf(420, 420, "cold-coffee,can", 119) },
  { id: 20, name: "Frozen French Fries", brand: "McCain", sub: "420 g", price: 119, mrp: 149, emoji: "🍟", cat: "frozen", disc: 20, rating: 4.5, reviews: 2671, tags: ["frozen"], tone: "#fff6e8", image: lf(420, 420, "french-fries,packet", 120) },
  { id: 21, name: "Vanilla Ice Cream", brand: "Kwality Walls", sub: "700 ml", price: 180, mrp: 215, emoji: "🍨", cat: "frozen", disc: 16, rating: 4.7, reviews: 2178, tags: ["dessert"], tone: "#fff2f8", image: lf(420, 420, "ice-cream,tub", 121) },
  { id: 22, name: "Mr. Muscle Kitchen Cleaner", brand: "Mr. Muscle", sub: "450 ml", price: 177, mrp: 249, emoji: "🧴", cat: "household", disc: 29, rating: 4.7, reviews: 3700, tags: ["instant clean"], tone: "#fff2e8", image: lf(420, 420, "kitchen-cleaner,spray", 122) },
  { id: 23, name: "Harpic Toilet Cleaner", brand: "Harpic", sub: "1 L", price: 200, mrp: 245, emoji: "🧼", cat: "household", disc: 18, rating: 4.7, reviews: 21200, tags: ["bestseller"], tone: "#eef3ff", image: lf(420, 420, "toilet-cleaner,bottle", 123) },
  { id: 24, name: "Beco Floor Cleaner", brand: "BECO", sub: "1 L", price: 102, mrp: 205, emoji: "🫧", cat: "household", disc: 50, rating: 4.7, reviews: 4000, tags: ["eco"], tone: "#eef9ef", image: lf(420, 420, "floor-cleaner,bottle", 124) },
  { id: 25, name: "Dettol Foaming Handwash", brand: "Dettol", sub: "700 ml", price: 150, mrp: 179, emoji: "🧴", cat: "personal", disc: 16, rating: 4.7, reviews: 12780, tags: ["foaming"], tone: "#eef9ee", image: lf(420, 420, "handwash,bottle", 125) },
  { id: 26, name: "Pears Bathing Soap", brand: "Pears", sub: "3 x 125 g", price: 186, mrp: 203, emoji: "🧼", cat: "personal", disc: 8, rating: 4.8, reviews: 10700, tags: ["germ protection"], tone: "#fff7e8", image: lf(420, 420, "soap,bar", 126) },
  { id: 27, name: "Yardley Talcum Powder", brand: "Yardley", sub: "250 g", price: 202, mrp: 222, emoji: "🌿", cat: "personal", disc: 9, rating: 4.7, reviews: 1700, tags: ["lavender"], tone: "#f6f0ff", image: lf(420, 420, "talcum,powder,bottle", 127) },
  { id: 28, name: "Surf Excel Matic Liquid", brand: "Surf Excel", sub: "2 L", price: 316, mrp: 395, emoji: "🧺", cat: "laundry", disc: 20, rating: 4.7, reviews: 7800, tags: ["stain removal"], tone: "#eef1ff", image: lf(420, 420, "detergent,pouch", 128) },
  { id: 29, name: "Rin Matic Detergent", brand: "Rin", sub: "2 kg", price: 177, mrp: 249, emoji: "💧", cat: "laundry", disc: 29, rating: 4.8, reviews: 36200, tags: ["fresh"], tone: "#eef7ff", image: lf(420, 420, "washing-powder,bag", 129) },
  { id: 30, name: "Wheel Detergent Powder", brand: "Wheel", sub: "4 kg", price: 216, mrp: 236, emoji: "🌼", cat: "laundry", disc: 8, rating: 4.7, reviews: 15800, tags: ["super saver"], tone: "#eef9ec", image: lf(420, 420, "detergent,bucket", 130) },
  { id: 31, name: "Pampers Baby Wipes", brand: "Pampers", sub: "72 pulls", price: 199, mrp: 249, emoji: "👶", cat: "baby", disc: 20, rating: 4.9, reviews: 3201, tags: ["bestseller"], tone: "#eef8ff", image: lf(420, 420, "baby-wipes,packet", 131) },
  { id: 32, name: "Cerelac Wheat Apple", brand: "Nestle", sub: "300 g", price: 242, mrp: 285, emoji: "🍼", cat: "baby", disc: 15, rating: 4.8, reviews: 1290, tags: ["baby food"], tone: "#fff7eb", image: lf(420, 420, "baby-food,tin", 132) },
];

export const offers = [
  { id: 1, title: "All New SmartMart Experience", subtitle: "Zero platform fees and curated everyday pricing", code: "AUTO", emoji: "🛍", gradient: "linear-gradient(135deg,#efe1ff 0%,#f8eefe 100%)", accent: "#7c3aed", cat: null },
  { id: 2, title: "Get essentials in 10 minutes", subtitle: "Fresh groceries, dairy and snacks delivered lightning fast", code: "FAST10", emoji: "⚡", gradient: "linear-gradient(135deg,#dff9ff 0%,#edfdf6 100%)", accent: "#0f8db3", cat: null },
  { id: 3, title: "Smart Savings Weekend", subtitle: "Up to 50% off on household cleaning and personal hygiene", code: "SAVE50", emoji: "🏷", gradient: "linear-gradient(135deg,#fff1e8 0%,#fff8ef 100%)", accent: "#ff6b2c", cat: "household" },
  { id: 4, title: "Breakfast Rush", subtitle: "Cereals, bread and milk combos starting at just ₹99", code: "MORNING", emoji: "🌤", gradient: "linear-gradient(135deg,#fff3c9 0%,#fff8e5 100%)", accent: "#d97706", cat: "dairy" },
];

export const heroStats = [
  { value: "10 min", label: "Average Delivery" },
  { value: "7,000+", label: "Products Live" },
  { value: "4.8★", label: "App Rating" },
  { value: "24x7", label: "Orders Open" },
];

export const serviceSteps = [
  { title: "Open the app", text: "Choose from groceries, fruits, snacks, drinks, cleaning and personal care in one place.", emoji: "📱" },
  { title: "Place an order", text: "Add your favourites to cart, unlock offers, and schedule a super quick doorstep drop.", emoji: "🛒" },
  { title: "Get speedy delivery", text: "Track your order live and receive essentials in minutes across your neighbourhood.", emoji: "📦" },
];

export const trendingSearches = {
  Categories: ["Ice Creams", "Cold Beverages", "Baby Food", "Mosquito Repellents", "Breakfast Combos", "Fresh Fruits"],
  Products: ["Amul Butter", "Lahori Jeera", "Diet Coke", "Masala Chaas", "Coconut Water", "Tomato Ketchup"],
  Brands: ["Amul", "Fortune", "Dettol", "Surf Excel", "Yardley", "India Gate"],
};

export const popularSearches = {
  Products: ["Avocado", "Strawberry", "Paneer", "Blueberry", "Lady Finger", "Potato", "Lemon", "Mushroom"],
  Brands: ["Yakult", "MyMuse", "Aashirvaad", "Too Yumm", "Lays", "Nandini", "Superyou", "Ferns and Petals"],
  Categories: ["Grocery", "Fresh Fruits", "Fresh Vegetables", "Butter", "Curd", "Chips", "Cheese Slice", "Refined Oil"],
};

export const homeShelves = [
  { title: "Fresh Fruits & Vegetables", cat: "fruits" },
  { title: "Dairy, Bread & Eggs", cat: "dairy" },
  { title: "Atta, Rice, Oil & Dals", cat: "staples" },
  { title: "Meat, Fish & Eggs", cat: "meat" },
  { title: "Snacks & Drinks", cat: "snacks" },
  { title: "Breakfast & Sauces", cat: "breakfast" },
  { title: "Tea, Coffee & More", cat: "beverages" },
  { title: "Frozen Food", cat: "frozen" },
  { title: "Household Cleaning", cat: "household" },
  { title: "Personal Hygiene", cat: "personal" },
  { title: "Laundry Care", cat: "laundry" },
  { title: "Baby Care", cat: "baby" },
];

export const footerColumns = [
  ["Home", "Delivery Areas", "Careers", "Customer Support", "Press", "Recipes"],
  ["Privacy Policy", "Terms of Use", "Responsible Disclosure", "Sell on SmartMart", "Deliver with SmartMart"],
];

const makeItem = (id, name, brand, price, mrp, image, tone, tag, cat = "snacks") => ({
  id,
  name,
  brand,
  sub: "1 pc",
  price,
  mrp,
  image,
  tone,
  cat,
  disc: Math.max(0, Math.round(((mrp - price) / mrp) * 100)),
  rating: 4.6,
  reviews: 1200 + id * 17,
  tags: [tag],
  emoji: "📦",
});

export const tabCatalogs = {
  cafe: {
    title: "Cafe Picks",
    description: "Coffee, bakes and fast bite combos made to feel like a proper cafe tab inside the store.",
    hero: [
      { title: "Fresh brews & snacks", subtitle: "Croissants, brownies, iced coffee and quick breakfast picks", gradient: "linear-gradient(135deg,#f5e7da,#fff7ef)", accent: "#8c4d18" },
      { title: "Office coffee run", subtitle: "Order cold brews, muffins and sandwich combos in minutes", gradient: "linear-gradient(135deg,#ede7ff,#faf8ff)", accent: "#6445c7" },
    ],
    items: [
      makeItem(201, "Cold Brew Latte", "Cafe One", 89, 110, lf(420, 420, "iced-coffee,cafe", 501), "#f5ece6", "barista", "beverages"),
      makeItem(202, "Butter Croissant", "Cafe One", 75, 95, lf(420, 420, "croissant,bakery", 502), "#fff1dd", "bestseller", "breakfast"),
      makeItem(203, "Blueberry Muffin", "Cafe One", 69, 85, lf(420, 420, "muffin,bakery", 503), "#f7ecff", "sweet", "breakfast"),
      makeItem(204, "Hazelnut Cold Coffee", "Cafe One", 95, 120, lf(420, 420, "cold-coffee,cup", 504), "#f2ece7", "chilled", "beverages"),
      makeItem(205, "Chocolate Brownie", "Cafe One", 79, 99, lf(420, 420, "brownie,dessert", 505), "#f4ece7", "dessert", "breakfast"),
      makeItem(206, "Veg Sandwich", "Cafe One", 119, 145, lf(420, 420, "sandwich,cafe", 506), "#eef8e8", "quick bite", "breakfast"),
      makeItem(207, "Cappuccino Cup", "Cafe One", 99, 125, lf(420, 420, "cappuccino,coffee", 507), "#f5eee8", "hot", "beverages"),
      makeItem(208, "Cheese Garlic Bun", "Cafe One", 84, 102, lf(420, 420, "bun,bakery", 508), "#fff3e6", "oven fresh", "breakfast"),
    ],
  },
  home: {
    title: "Home Essentials",
    description: "Decor, storage and everyday home helpers grouped into their own shoppable tab.",
    hero: [
      { title: "Refresh every room", subtitle: "Storage, fresheners, organisers and utility items", gradient: "linear-gradient(135deg,#edf9ff,#ffffff)", accent: "#0f8db3" },
      { title: "Clean, store, repeat", subtitle: "Household must-haves curated for kitchen, bath and bedroom", gradient: "linear-gradient(135deg,#eefbf7,#ffffff)", accent: "#0e9f8a" },
    ],
    items: [
      makeItem(209, "Scented Candle Jar", "HomeGlow", 199, 249, lf(420, 420, "candle,home", 509), "#fff4ef", "decor", "home"),
      makeItem(210, "Cotton Storage Basket", "Nest Home", 349, 420, lf(420, 420, "basket,storage", 510), "#f5efe5", "organiser", "home"),
      makeItem(211, "Kitchen Tissue Roll", "SoftHome", 129, 150, lf(420, 420, "tissue-roll,kitchen", 511), "#f8f9fd", "utility", "home"),
      makeItem(212, "Room Freshener Spray", "Air Bloom", 189, 225, lf(420, 420, "room-freshener,spray", 512), "#eefcff", "fresh", "home"),
      makeItem(213, "Laundry Basket", "Nest Home", 399, 499, lf(420, 420, "laundry-basket,home", 513), "#eef4ff", "bestseller", "home"),
      makeItem(214, "Table Lamp", "GlowCraft", 699, 799, lf(420, 420, "table-lamp,home", 514), "#fff7e9", "lighting", "home"),
      makeItem(215, "Glass Storage Jars", "Kitchen Craft", 289, 340, lf(420, 420, "storage-jars,kitchen", 515), "#f8fbff", "kitchen", "home"),
      makeItem(216, "Soft Cushion Cover", "CozyNest", 249, 299, lf(420, 420, "cushion,home", 516), "#fff0f7", "comfort", "home"),
    ],
  },
  toys: {
    title: "Toys & Fun",
    description: "Gifts, games and playful picks for kids and family time.",
    hero: [
      { title: "Playtime delivered", subtitle: "Board games, plush toys and learning kits for every age", gradient: "linear-gradient(135deg,#fff1ef,#fffaf4)", accent: "#ef5a6f" },
      { title: "Weekend surprise", subtitle: "Quick delivery on puzzles, crayons and gifting ideas", gradient: "linear-gradient(135deg,#f2ecff,#fbf8ff)", accent: "#7c3aed" },
    ],
    items: [
      makeItem(217, "Building Blocks Set", "PlayBox", 499, 599, lf(420, 420, "building-blocks,toy", 517), "#eef3ff", "creative", "toys"),
      makeItem(218, "Rainbow Teddy Bear", "Cuddle Co", 399, 480, lf(420, 420, "teddy-bear,toy", 518), "#fff0f6", "gift", "toys"),
      makeItem(219, "Speed Mini Car", "KidDrive", 249, 310, lf(420, 420, "toy-car", 519), "#eefcff", "play", "toys"),
      makeItem(220, "Puzzle Board 100 pcs", "Brainy", 229, 289, lf(420, 420, "puzzle,toy", 520), "#fff6e7", "brain game", "toys"),
      makeItem(221, "Crayon Art Kit", "ColorPop", 279, 340, lf(420, 420, "crayons,art-kit", 521), "#fff1ea", "art", "toys"),
      makeItem(222, "Space Action Figure", "AstroKid", 359, 429, lf(420, 420, "action-figure,toy", 522), "#eef2ff", "collectible", "toys"),
      makeItem(223, "Bubble Maker Toy", "FunBurst", 189, 240, lf(420, 420, "bubble-toy", 523), "#eefcff", "outdoor", "toys"),
      makeItem(224, "Learning Flash Cards", "Tiny Minds", 159, 199, lf(420, 420, "flash-cards,kids", 524), "#fff8ec", "learning", "toys"),
    ],
  },
  fresh: {
    title: "Fresh Picks",
    description: "Farm produce, dairy and protein-rich essentials grouped into a dedicated fresh tab.",
    hero: [
      { title: "Fresh every hour", subtitle: "Seasonal fruits, leafy greens and daily dairy in one view", gradient: "linear-gradient(135deg,#e4faec,#ffffff)", accent: "#1f9b46" },
      { title: "Protein and produce", subtitle: "Eggs, fish, chicken and salad-friendly picks", gradient: "linear-gradient(135deg,#eef7ff,#ffffff)", accent: "#0f8db3" },
    ],
    items: products.filter((item) => ["fruits", "dairy", "meat"].includes(item.cat)),
  },
  electronics: {
    title: "Electronics",
    description: "Quick-need accessories and daily-use gadgets like a real convenience catalog.",
    hero: [
      { title: "Chargers to speakers", subtitle: "Daily electronics and office accessories in one fast lane", gradient: "linear-gradient(135deg,#edf3ff,#fbfcff)", accent: "#4b7cff" },
      { title: "Need it now?", subtitle: "Cables, earbuds and smart home gear delivered quickly", gradient: "linear-gradient(135deg,#eefcff,#fbfffe)", accent: "#0f8db3" },
    ],
    items: [
      makeItem(225, "Wireless Earbuds", "SoundLoop", 1499, 1899, lf(420, 420, "earbuds,electronics", 525), "#eef2ff", "audio", "electronics"),
      makeItem(226, "Fast Charging Cable", "VoltGo", 249, 320, lf(420, 420, "usb-c-cable", 526), "#eefcff", "cable", "electronics"),
      makeItem(227, "Power Bank 10000mAh", "VoltGo", 999, 1299, lf(420, 420, "power-bank", 527), "#f3f5fb", "travel", "electronics"),
      makeItem(228, "Bluetooth Speaker", "BeatBox", 1299, 1599, lf(420, 420, "bluetooth-speaker", 528), "#eef8ff", "party", "electronics"),
      makeItem(229, "Smart LED Bulb", "LiteOn", 399, 499, lf(420, 420, "smart-bulb", 529), "#fff9e7", "home tech", "electronics"),
      makeItem(230, "Wireless Mouse", "WorkMate", 549, 690, lf(420, 420, "wireless-mouse", 530), "#f5f7fb", "office", "electronics"),
      makeItem(231, "Laptop Sleeve", "Urban Tech", 799, 940, lf(420, 420, "laptop-sleeve", 531), "#eef3ff", "carry", "electronics"),
      makeItem(232, "Phone Tripod Stand", "ClickIt", 349, 420, lf(420, 420, "phone-tripod", 532), "#eefcff", "creator", "electronics"),
    ],
  },
  mobiles: {
    title: "Mobiles & Accessories",
    description: "Mobile accessories and support gear split into their own tab.",
    hero: [
      { title: "Phone essentials", subtitle: "Cases, chargers, stands and small upgrades", gradient: "linear-gradient(135deg,#eef2ff,#ffffff)", accent: "#4b7cff" },
      { title: "Ready for the rush", subtitle: "Cables, car mounts and screen care accessories", gradient: "linear-gradient(135deg,#fff1f7,#ffffff)", accent: "#ff4f8d" },
    ],
    items: [
      makeItem(233, "Transparent Phone Case", "CaseLab", 299, 360, lf(420, 420, "phone-case", 533), "#f5f7fb", "case", "mobiles"),
      makeItem(234, "20W Fast Charger", "VoltGo", 699, 820, lf(420, 420, "phone-charger", 534), "#f5f7fb", "charger", "mobiles"),
      makeItem(235, "Screen Guard Pack", "CaseLab", 249, 320, lf(420, 420, "screen-protector,phone", 535), "#f8fbff", "protection", "mobiles"),
      makeItem(236, "Magnetic Car Mount", "DriveFix", 499, 620, lf(420, 420, "car-phone-mount", 536), "#f3f5fb", "travel", "mobiles"),
      makeItem(237, "Foldable Phone Stand", "DeskPop", 199, 260, lf(420, 420, "phone-stand", 537), "#eefcff", "desk", "mobiles"),
      makeItem(238, "Braided Type-C Cable", "VoltGo", 269, 340, lf(420, 420, "usb-c-cable,phone", 538), "#eefcff", "cable", "mobiles"),
      makeItem(239, "Wireless Neckband", "SoundLoop", 999, 1249, lf(420, 420, "neckband-earphones", 539), "#eef2ff", "audio", "mobiles"),
      makeItem(240, "Phone Cleaning Kit", "CaseLab", 179, 220, lf(420, 420, "phone-cleaning-kit", 540), "#fff8ef", "clean", "mobiles"),
    ],
  },
  beauty: {
    title: "Beauty & Self Care",
    description: "Skincare, makeup and wellness products in a dedicated beauty tab.",
    hero: [
      { title: "Glow in minutes", subtitle: "Face care, makeup staples and body care picks", gradient: "linear-gradient(135deg,#fff0f7,#ffffff)", accent: "#ff4f8d" },
      { title: "Self care cart", subtitle: "Build a quick beauty basket with trusted brands", gradient: "linear-gradient(135deg,#fef4ea,#ffffff)", accent: "#ff8a5c" },
    ],
    items: [
      makeItem(241, "Hydrating Face Wash", "GlowLab", 229, 280, lf(420, 420, "face-wash,beauty", 541), "#eefcff", "skincare", "beauty"),
      makeItem(242, "Tinted Lip Balm", "GlowLab", 179, 220, lf(420, 420, "lip-balm", 542), "#fff0f7", "daily", "beauty"),
      makeItem(243, "Vitamin C Serum", "PureSkin", 499, 620, lf(420, 420, "serum,beauty", 543), "#fff8ef", "serum", "beauty"),
      makeItem(244, "Soft Matte Compact", "Luma", 349, 430, lf(420, 420, "compact-powder", 544), "#fff4ef", "makeup", "beauty"),
      makeItem(245, "Aloe Vera Gel", "Nature Care", 199, 250, lf(420, 420, "aloe-vera-gel", 545), "#eef9ef", "cooling", "beauty"),
      makeItem(246, "Perfume Mist", "Bloom", 399, 480, lf(420, 420, "perfume-bottle", 546), "#f6f0ff", "fragrance", "beauty"),
      makeItem(247, "Sheet Mask Combo", "PureSkin", 299, 360, lf(420, 420, "sheet-mask,beauty", 547), "#eefcff", "hydration", "beauty"),
      makeItem(248, "Nail Paint Duo", "Luma", 189, 240, lf(420, 420, "nail-paint", 548), "#fff0f7", "color", "beauty"),
    ],
  },
  fashion: {
    title: "Fashion Finds",
    description: "Quick-buy apparel and accessories that make the store feel broader and more real.",
    hero: [
      { title: "Everyday wear", subtitle: "Tees, caps, totes and socks in a simple fast-fashion lane", gradient: "linear-gradient(135deg,#eef4ff,#ffffff)", accent: "#4b7cff" },
      { title: "Grab and go style", subtitle: "Casual essentials and accessories that ship quickly", gradient: "linear-gradient(135deg,#fff0f7,#ffffff)", accent: "#ff4f8d" },
    ],
    items: [
      makeItem(249, "Classic Crew T-Shirt", "Urban Loop", 499, 620, lf(420, 420, "tshirt,fashion", 549), "#f5f7fb", "casual", "fashion"),
      makeItem(250, "Canvas Tote Bag", "Urban Loop", 399, 480, lf(420, 420, "tote-bag", 550), "#f5efe5", "carry", "fashion"),
      makeItem(251, "Ankle Socks Pack", "StepIn", 249, 320, lf(420, 420, "socks,fashion", 551), "#f8fbff", "essentials", "fashion"),
      makeItem(252, "Minimal Cap", "Urban Loop", 349, 420, lf(420, 420, "baseball-cap", 552), "#eef4ff", "sporty", "fashion"),
      makeItem(253, "Slides Sandals", "StepIn", 599, 720, lf(420, 420, "slippers,sandals", 553), "#f8fbff", "comfort", "fashion"),
      makeItem(254, "Printed Hoodie", "Urban Loop", 899, 1099, lf(420, 420, "hoodie,fashion", 554), "#eef2ff", "winter", "fashion"),
      makeItem(255, "Casual Wallet", "Carry Craft", 449, 560, lf(420, 420, "wallet,leather", 555), "#fff4ef", "daily", "fashion"),
      makeItem(256, "Sports Bottle Sling", "Carry Craft", 299, 360, lf(420, 420, "sling-bag", 556), "#eefcff", "travel", "fashion"),
    ],
  },
};
