import { useEffect, useMemo, useState } from "react";
import { useProducts } from "../context/ProductsContext";
import { categories } from "../data";
import DownloadCta from "../components/DownloadCta";
import ProductCard from "../components/ProductCard";

const menuImage = (url) => ({ image: url });

const categoryMenus = {
  fruits: [
    {
      label: "All",
      ...menuImage(
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "Fresh Vegetables",
      keywords: ["vegetable", "broccoli", "spinach", "onion", "potato", "carrot", "tomato", "chilli", "mushroom", "coriander"],
      ...menuImage(
        "https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "New Launches",
      tags: ["new"],
      ...menuImage(
        "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "Fresh Fruits",
      keywords: ["fruit", "banana", "orange", "grapes", "apple", "guava", "papaya", "pear"],
      ...menuImage(
        "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "Exotics & Premium",
      keywords: ["avocado", "kiwi", "blueberry", "dragon fruit", "premium"],
      tags: ["premium"],
      ...menuImage(
        "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "Mangoes & Melons",
      keywords: ["mango", "melon", "watermelon", "muskmelon"],
      ...menuImage(
        "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "Organics",
      keywords: ["organic"],
      ...menuImage(
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
    {
      label: "Leafy, Herbs & More",
      keywords: ["leaf", "spinach", "mint", "coriander", "curry leaf", "herb", "betel"],
      ...menuImage(
        "https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?auto=format&fit=crop&w=400&h=400&q=80",
      ),
    },
  ],
  dairy: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Milk", keywords: ["milk"], ...menuImage("https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Bread", keywords: ["bread", "bun", "croissant"], ...menuImage("https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Eggs", keywords: ["egg"], ...menuImage("https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Paneer", keywords: ["paneer", "cheese"], ...menuImage("https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Butter", keywords: ["butter"], ...menuImage("https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Curd", keywords: ["curd", "yogurt"], ...menuImage("https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
  staples: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Atta", keywords: ["atta", "flour"], ...menuImage("https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Rice", keywords: ["rice"], ...menuImage("https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Oil", keywords: ["oil", "ghee"], ...menuImage("https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Dals", keywords: ["dal", "lentil"], ...menuImage("https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Salt", keywords: ["salt"], ...menuImage("https://images.unsplash.com/photo-1518110925495-5fe2cb6f2b1c?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Sugar", keywords: ["sugar", "jaggery"], ...menuImage("https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
  meat: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Chicken", keywords: ["chicken"], ...menuImage("https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Fish", keywords: ["fish"], ...menuImage("https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Mutton", keywords: ["mutton"], ...menuImage("https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Seafood", keywords: ["prawn", "seafood", "crab"], ...menuImage("https://images.unsplash.com/photo-1565680018434-b513d0e4ff0d?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
  snacks: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1566479179810-9a6206f8c4f4?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Chips", keywords: ["chips", "crisps"], ...menuImage("https://images.unsplash.com/photo-1566479179810-9a6206f8c4f4?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Biscuits", keywords: ["biscuit", "cookie"], ...menuImage("https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Soft Drinks", keywords: ["cola", "soda", "juice", "drink"], ...menuImage("https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Namkeen", keywords: ["namkeen", "mixture", "noodle"], ...menuImage("https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
  breakfast: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Breakfast", keywords: ["cereal", "flakes", "breakfast", "croissant", "muffin"], ...menuImage("https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Sauces", keywords: ["ketchup", "sauce", "jam", "spread"], ...menuImage("https://images.unsplash.com/photo-1470119693884-47d3a1d1f180?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Cereal", keywords: ["cereal", "flakes", "oats"], ...menuImage("https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Dry Fruits", keywords: ["dry fruit", "almond", "cashew", "trail mix", "nuts"], ...menuImage("https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
  beverages: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Tea", keywords: ["tea"], ...menuImage("https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Coffee", keywords: ["coffee", "mocha", "latte", "cappuccino"], ...menuImage("https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Juices", keywords: ["juice", "drink"], ...menuImage("https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Energy Drinks", keywords: ["energy", "sparkling"], ...menuImage("https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
  frozen: [
    { label: "All", ...menuImage("https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Ice Creams", keywords: ["ice cream", "cone", "dessert"], ...menuImage("https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Fries", keywords: ["fries", "potato"], ...menuImage("https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=400&h=400&q=80") },
    { label: "Frozen Snacks", keywords: ["frozen", "momos", "snack"], ...menuImage("https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=400&h=400&q=80") },
  ],
};

const matchesMenu = (product, menu) => {
  if (!menu || menu.label === "All") return true;

  const haystack = [
    product.name,
    product.brand,
    product.sub,
    product.unit,
    product.description,
    ...(product.tags || []),
  ]
    .join(" ")
    .toLowerCase();

  const keywordMatch =
    !menu.keywords?.length ||
    menu.keywords.some((keyword) => haystack.includes(keyword.toLowerCase()));
  const tagMatch =
    !menu.tags?.length ||
    menu.tags.some((tag) =>
      (product.tags || []).map((item) => item.toLowerCase()).includes(tag.toLowerCase()),
    );

  return keywordMatch && tagMatch;
};

const categoryAliases = {
  fruits: ["fruits", "fruit", "vegetable", "vegetables", "fresh"],
  dairy: ["dairy", "bread", "eggs", "egg"],
  staples: ["staples", "atta", "rice", "oil", "dal", "dals", "flour"],
  meat: ["meat", "fish", "seafood", "prawn"],
  snacks: ["snacks", "snack", "chips", "drink", "drinks"],
  breakfast: ["breakfast", "cereal", "sauce", "sauces"],
  beverages: ["beverages", "cafe", "coffee", "tea", "juice"],
  frozen: ["frozen", "icecream", "ice cream"],
  household: ["household", "cleaning"],
  personal: ["personal", "hygiene", "soap"],
  laundry: ["laundry", "detergent"],
  baby: ["baby"],
  home: ["home"],
  fashion: ["fashion"],
  electronics: ["electronics"],
  mobiles: ["mobiles"],
  beauty: ["beauty"],
  toys: ["toys"],
  cafe: ["cafe"],
};

const productMatchesCategory = (product, selectedCategoryId) => {
  if (!selectedCategoryId) return true;

  const normalized = String(product?.cat || product?.category || product?.subCategory || "")
    .toLowerCase();
  const aliases = categoryAliases[selectedCategoryId] || [selectedCategoryId];

  return aliases.some((alias) => {
    const target = String(alias).toLowerCase();
    return normalized === target || normalized.includes(target) || target.includes(normalized);
  });
};

export default function CategoriesPage({ initialCategory = null, setPage }) {
  const [selected, setSelected] = useState(initialCategory);
  const [selectedMenu, setSelectedMenu] = useState("All");
  const { products } = useProducts();

  useEffect(() => {
    setSelected(initialCategory);
    setSelectedMenu("All");
  }, [initialCategory]);

  const selectedCategory = categories.find((category) => category.id === selected);
  const filteredProducts = useMemo(() => {
    if (!selected) return products;
    const categoryItems = products.filter((product) => productMatchesCategory(product, selected));
    const menuConfig =
      (categoryMenus[selected] || []).find((item) => item.label === selectedMenu) ||
      { label: "All" };
    const menuMatched = categoryItems.filter((product) => matchesMenu(product, menuConfig));
    return menuMatched.length ? menuMatched : categoryItems;
  }, [products, selected, selectedMenu]);

  if (selectedCategory) {
    const menuItems = categoryMenus[selectedCategory.id] || [{ label: "All" }];

    return (
      <div
        style={{
          background: "#fff",
          minHeight: "100vh",
          fontFamily: "'Manrope','Segoe UI',sans-serif",
          padding: "12px 0 40px",
        }}
      >
        <div style={{ maxWidth: 1520, margin: "0 auto", padding: "0 24px" }}>
          <div
            style={{
              fontSize: 14,
              color: "#667085",
              marginBottom: 18,
              display: "flex",
              gap: 10,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => setPage?.("home")}
              style={{
                border: "none",
                background: "transparent",
                color: "#667085",
                cursor: "pointer",
                padding: 0,
                fontSize: 14,
              }}
            >
              Home
            </button>
            <span>›</span>
            <span>{selectedCategory.name}</span>
            <span>›</span>
            <span style={{ color: "#111827", fontWeight: 700 }}>{selectedMenu}</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "220px minmax(0, 1fr)",
              gap: 24,
              alignItems: "start",
            }}
          >
            <div
              style={{
                borderRight: "1px solid #eef2f7",
                paddingRight: 18,
              }}
            >
              {menuItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedMenu(item.label)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    border: "none",
                    background:
                      selectedMenu === item.label ? "#f8edff" : "transparent",
                    borderLeft:
                      selectedMenu === item.label
                        ? "3px solid #d946ef"
                        : "3px solid transparent",
                    padding: "14px 14px",
                    textAlign: "left",
                    color: selectedMenu === item.label ? "#7c2ae8" : "#4b5563",
                    fontWeight: selectedMenu === item.label ? 800 : 600,
                    cursor: "pointer",
                    marginBottom: 6,
                  }}
                >
                  <img
                    src={item.image || selectedCategory.image}
                    alt={item.label}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      objectFit: "cover",
                    }}
                  />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div>
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 900,
                  color: "#111827",
                  marginBottom: 10,
                }}
              >
                {selectedMenu}
              </div>
              {!filteredProducts.length && (
                <div style={{ color: "#667085", marginBottom: 16 }}>
                  No items matched this section yet.
                </div>
              )}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
                  gap: 18,
                }}
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 40 }}>
            <DownloadCta />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#f6f7fb",
        minHeight: "100vh",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
        padding: "28px 0 48px",
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px" }}>
        <div style={{ marginBottom: 36 }}>
          <h1
            style={{
              fontSize: 42,
              fontWeight: 800,
              color: "#1a2032",
              letterSpacing: -1.5,
              marginBottom: 10,
            }}
          >
            All Categories
          </h1>
          <p style={{ fontSize: 16, color: "#667085" }}>
            Browse the storefront by department.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
            gap: 16,
            marginBottom: 40,
          }}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelected(category.id)}
              style={{
                background: "#fff",
                border: "1px solid #edf0f5",
                borderRadius: 22,
                padding: 16,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <img
                src={category.image}
                alt={category.name}
                style={{
                  width: "100%",
                  height: 160,
                  borderRadius: 16,
                  objectFit: "cover",
                  marginBottom: 12,
                }}
              />
              <div style={{ fontSize: 16, fontWeight: 800, color: "#111827" }}>
                {category.name}
              </div>
            </button>
          ))}
        </div>

        <DownloadCta />
      </div>
    </div>
  );
}
