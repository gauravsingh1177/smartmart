import { useEffect, useRef, useState } from "react";
import { useProducts } from "../context/ProductsContext";
import { useAuth } from "../context/AuthContext";
import {
  categories,
  groceryKitchenCategories,
  heroStats,
  homeShelves,
  offers,
  popularSearches,
  serviceSteps,
  trendingSearches,
} from "../data";
import DownloadCta from "../components/DownloadCta";
import FaqSection from "../components/FaqSection";
import ProductCard from "../components/ProductCard";
import { navbarActionIcons } from "../components/Icons";

const FILTERS = ["All", "Best Sellers", "Offers", "Fresh Picks"];

export default function HomePage({
  searchQuery,
  setPage,
  openCollection,
  openCategory,
}) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeCat, setActiveCat] = useState("all");
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [heroIdx, setHeroIdx] = useState(0);
  const [featuredTick, setFeaturedTick] = useState(0);
  const categoryStripRef = useRef(null);
  const { products } = useProducts();
  const { user } = useAuth();

  const categoryMatches = (product, categoryId) => {
    const target = String(categoryId || "").toLowerCase();
    if (!target) return false;
    const normalized = String(product?.cat || product?.category || "").toLowerCase();
    return normalized === target || normalized.includes(target) || target.includes(normalized);
  };

  useEffect(() => {
    const timer = setInterval(
      () => setHeroIdx((i) => (i + 1) % offers.length),
      3500,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setFeaturedTick((prev) => prev + 1);
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const visibleProducts = products.filter((product) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const searchableText = [
        product.name,
        product.brand,
        product.sub,
        product.description,
        product.cat,
        product.category,
        ...(product.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return searchableText.includes(q);
    }

    if (activeCat !== "all" && !categoryMatches(product, activeCat)) return false;
    if (activeFilter === "Offers") return product.disc > 0;
    if (activeFilter === "Best Sellers")
      return product.tags?.includes("bestseller");
    if (activeFilter === "Fresh Picks") return product.tags?.includes("fresh");
    return true;
  });

  const rotateItems = (items, take = 8, step = 1) => {
    if (user?.role === "admin" || items.length <= take) return items;
    const start = (featuredTick * step) % items.length;
    const wrapped = [...items, ...items];
    return wrapped.slice(start, start + take);
  };

  const featuredProducts = rotateItems(visibleProducts, 8, 1);

  const isSearch = Boolean(searchQuery);
  const shelfConfigs = homeShelves.map((shelf) => ({
    title: shelf.title,
    items: products.filter((product) => categoryMatches(product, shelf.cat)),
  }));
  const productSection = (
    <div
      id="products-section"
      style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 24px" }}
    >
      <div
        style={{
          background: "#fff",
          border: "1px solid #edf0f5",
          borderRadius: 28,
          padding: "22px 22px 28px",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 18,
            flexWrap: "wrap",
          }}
        >
          <h2
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#151a28",
              margin: 0,
            }}
          >
            {isSearch
              ? `Results for "${searchQuery}"`
              : activeCat !== "all"
                ? categories.find((c) => c.id === activeCat)?.name
                : "All Products"}
          </h2>
          {activeCat !== "all" && (
            <button
              onClick={() => setActiveCat("all")}
              style={{
                fontSize: 12,
                color: "#667085",
                background: "#f8f9fc",
                border: "1px solid #e8ecf4",
                borderRadius: 16,
                padding: "8px 14px",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Clear filter
            </button>
          )}
        </div>

        {!isSearch && (
          <div
            style={{
              display: "flex",
              gap: 10,
              overflowX: "auto",
              paddingBottom: 4,
              marginBottom: 22,
              scrollbarWidth: "none",
            }}
          >
            {FILTERS.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                style={{
                  background: activeFilter === filter ? "#1d2438" : "#f8f9fc",
                  border: "1px solid #e8ecf4",
                  borderRadius: 999,
                  padding: "10px 18px",
                  fontSize: 13,
                  fontWeight: 800,
                  color: activeFilter === filter ? "#fff" : "#667085",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        )}

        {visibleProducts.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 20px",
              color: "#7b8fa8",
            }}
          >
            <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
            <div
              style={{
                fontSize: 20,
                color: "#1f2330",
                marginBottom: 8,
                fontWeight: 800,
              }}
            >
              No products found
            </div>
            <div style={{ fontSize: 14 }}>
              Try a different filter or search term
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
              gap: 16,
            }}
          >
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        {!isSearch && visibleProducts.length > 12 && (
          <div
            style={{
              marginTop: 16,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button
              type="button"
              onClick={() =>
                openCollection({
                  title:
                    activeCat !== "all"
                      ? categories.find((c) => c.id === activeCat)?.name ||
                        "Products"
                      : "All Products",
                  items: visibleProducts,
                  description:
                    "Showing complete product listing from the live catalog.",
                })
              }
              style={{
                border: "none",
                background: "transparent",
                color: "#ff2d73",
                fontSize: 14,
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              See all ›
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const promoItems = [
    {
      icon: navbarActionIcons.offers,
      text: "Free delivery on orders above ₹199",
    },
    {
      icon: navbarActionIcons.categories,
      text: "Zero platform fee on selected categories",
    },
    {
      icon: navbarActionIcons.search,
      text: "Fresh fruits and vegetables restocked hourly",
    },
    {
      icon: navbarActionIcons.offers,
      text: "Smart deals on household and personal care",
    },
    {
      icon: navbarActionIcons.location,
      text: "Live order tracking from store to doorstep",
    },
  ];

  const shelfSections = !isSearch
    ? shelfConfigs.map((shelf) => {
        const shelfItems = shelf.items.slice(0, 4);
        return (
          <div
            key={shelf.title}
            style={{
              background: "#fff",
              border: "1px solid #edf0f5",
              borderRadius: 28,
              padding: "22px 22px 28px",
              marginBottom: 22,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 800 }}>{shelf.title}</div>
              <button
                onClick={() => {
                  openCollection({
                    title: shelf.title,
                    items: shelf.items,
                    description: `Showing all products from ${shelf.title}.`,
                  });
                }}
                style={{
                  border: "none",
                  background: "transparent",
                  color: "#ff2d73",
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                See all ›
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                gap: 16,
              }}
            >
              {shelfItems.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        );
      })
    : null;

  return (
    <div
      style={{
        background: "#f6f7fb",
        minHeight: "100vh",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
        color: "#1f2330",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #eceff5",
          overflow: "hidden",
          padding: "10px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            animation: "ticker 24s linear infinite",
            whiteSpace: "nowrap",
          }}
        >
          {[...Array(2)]
            .flatMap(() => promoItems)
            .map((item, index) => (
              <span
                key={index}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 34px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#667085",
                  borderRight: "1px solid #edf0f4",
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.icon}
                </span>
                {item.text}
              </span>
            ))}
        </div>
      </div>

      {!isSearch && (
        <>
          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 20px" }}
          >
            <div
              style={{
                background: "#fff",
                border: "1px solid #edf0f5",
                borderRadius: 28,
                padding: "20px 20px 18px",
              }}
            >
              <div style={{ position: "relative" }}>
                <div
                  ref={categoryStripRef}
                  style={{
                    display: "flex",
                    gap: 16,
                    overflowX: "auto",
                    paddingBottom: 8,
                    scrollbarWidth: "none",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  {groceryKitchenCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        const targetCategory = category.targetCat || category.id;
                        if (openCategory) {
                          openCategory(targetCategory);
                          return;
                        }
                        setActiveCat(targetCategory);
                        document
                          .getElementById("products-section")
                          .scrollIntoView({ behavior: "smooth" });
                      }}
                      onMouseEnter={() => setHoveredCategory(category.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      style={{
                        minWidth: 140,
                        maxWidth: 140,
                        flex: "0 0 auto",
                        border: "none",
                        background: "transparent",
                        padding: 0,
                        cursor: "pointer",
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          height: 146,
                          borderRadius: 18,
                          overflow: "hidden",
                          background: "#f7f7f7",
                          boxShadow:
                            hoveredCategory === category.id
                              ? "0 18px 36px rgba(17, 24, 39, 0.12)"
                              : "0 4px 14px rgba(17, 24, 39, 0.05)",
                          transform:
                            hoveredCategory === category.id
                              ? "translateY(-3px)"
                              : "translateY(0)",
                          transition: "transform 160ms ease, box-shadow 160ms ease",
                          marginBottom: 12,
                        }}
                      >
                        <img
                          src={category.image}
                          alt={category.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#2b3141",
                          lineHeight: 1.3,
                        }}
                      >
                        {category.name}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    categoryStripRef.current?.scrollBy({
                      left: -520,
                      behavior: "smooth",
                    })
                  }
                  style={{
                    position: "absolute",
                    left: -6,
                    top: 52,
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "none",
                    background: "rgba(11, 11, 15, 0.55)",
                    color: "#fff",
                    fontSize: 28,
                    cursor: "pointer",
                    boxShadow: "0 12px 24px rgba(17, 24, 39, 0.12)",
                  }}
                  aria-label="Scroll categories backward"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() =>
                    categoryStripRef.current?.scrollBy({
                      left: 520,
                      behavior: "smooth",
                    })
                  }
                  style={{
                    position: "absolute",
                    right: -6,
                    top: 52,
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "none",
                    background: "rgba(11, 11, 15, 0.55)",
                    color: "#fff",
                    fontSize: 28,
                    cursor: "pointer",
                    boxShadow: "0 12px 24px rgba(17, 24, 39, 0.12)",
                  }}
                  aria-label="Scroll categories forward"
                >
                  ›
                </button>
              </div>
            </div>
          </div>

          <div
            style={{
              maxWidth: 1440,
              margin: "0 auto",
              padding: "22px 20px 16px",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
                gap: 18,
              }}
            >
              {offers.slice(0, 2).map((offer, index) => (
                <div
                  key={offer.id}
                  style={{
                    background: offer.gradient,
                    borderRadius: 32,
                    padding: "34px 30px",
                    minHeight: 245,
                    boxShadow:
                      heroIdx === index
                        ? "0 18px 42px rgba(65,75,116,0.15)"
                        : "0 10px 26px rgba(65,75,116,0.08)",
                    border: "1px solid rgba(255,255,255,0.5)",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      right: -30,
                      bottom: -28,
                      width: 160,
                      height: 160,
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.35)",
                    }}
                  />
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: offer.accent,
                      marginBottom: 16,
                    }}
                  >
                    SMARTMART SPECIAL
                  </div>
                  <div
                    style={{
                      fontSize: 44,
                      fontWeight: 800,
                      lineHeight: 1.02,
                      letterSpacing: "-0.05em",
                      maxWidth: 380,
                      marginBottom: 12,
                    }}
                  >
                    {offer.title}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      lineHeight: 1.35,
                      color: "#4f566b",
                      maxWidth: 360,
                      marginBottom: 18,
                    }}
                  >
                    {offer.subtitle}
                  </div>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      background: "#fff",
                      borderRadius: 999,
                      padding: "10px 16px",
                      fontSize: 14,
                      fontWeight: 800,
                      color: offer.accent,
                    }}
                  >
                    <span>{offer.emoji}</span>
                    {offer.code === "AUTO"
                      ? "Auto applied"
                      : `Use code ${offer.code}`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {productSection}
          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 2px" }}
          >
            {shelfSections}
          </div>

          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 24px" }}
          >
            <div
              style={{
                background: "#fff",
                border: "1px solid #edf0f5",
                borderRadius: 28,
                padding: "30px 28px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
                gap: 28,
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#f3e8ff",
                    borderRadius: 999,
                    padding: "8px 14px",
                    fontSize: 12,
                    fontWeight: 800,
                    color: "#7c3aed",
                    marginBottom: 18,
                  }}
                >
                  ⚡ Delivering in 10 minutes across Bengaluru
                </div>
                <h1
                  style={{
                    margin: 0,
                    fontSize: "clamp(2.5rem,6vw,4.8rem)",
                    lineHeight: 1.02,
                    letterSpacing: "-0.06em",
                    color: "#8f97af",
                    fontWeight: 800,
                  }}
                >
                  The place that fits all your needs
                </h1>
                <p
                  style={{
                    fontSize: 20,
                    lineHeight: 1.7,
                    color: "#5d6478",
                    maxWidth: 780,
                    margin: "22px 0 24px",
                  }}
                >
                  Crafted to feel like a real quick-commerce storefront with
                  fresh essentials, branded shelves, trusted deals and
                  delivery-first browsing.
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    flexWrap: "wrap",
                    marginBottom: 26,
                  }}
                >
                  <button
                    onClick={() =>
                      document
                        .getElementById("products-section")
                        .scrollIntoView({ behavior: "smooth" })
                    }
                    style={{
                      border: "none",
                      background: "#ff2d73",
                      color: "#fff",
                      borderRadius: 16,
                      padding: "15px 24px",
                      fontSize: 15,
                      fontWeight: 800,
                      cursor: "pointer",
                      boxShadow: "0 14px 30px rgba(255,45,115,0.22)",
                    }}
                  >
                    Start shopping
                  </button>
                  <button
                    onClick={() => setPage("offers")}
                    style={{
                      border: "1px solid #e7ebf3",
                      background: "#fff",
                      color: "#1f2330",
                      borderRadius: 16,
                      padding: "15px 22px",
                      fontSize: 15,
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    Explore offers
                  </button>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                    gap: 14,
                  }}
                >
                  {heroStats.map((stat) => (
                    <div
                      key={stat.label}
                      style={{
                        border: "1px solid #edf0f5",
                        borderRadius: 18,
                        padding: "16px 18px",
                        background: "#fafbfe",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 26,
                          fontWeight: 800,
                          color: "#1f2330",
                          marginBottom: 4,
                        }}
                      >
                        {stat.value}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#667085",
                          fontWeight: 700,
                        }}
                      >
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                {serviceSteps.map((step, index) => (
                  <div
                    key={step.title}
                    style={{
                      border: "1px solid #edf0f5",
                      borderRadius: 24,
                      padding: "20px 20px 22px",
                      background: index === 1 ? "#fff8fb" : "#fafbfe",
                    }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        background: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 28,
                        boxShadow: "0 10px 24px rgba(25,35,68,0.08)",
                        marginBottom: 16,
                      }}
                    >
                      {step.emoji}
                    </div>
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 800,
                        marginBottom: 8,
                      }}
                    >
                      {step.title}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        lineHeight: 1.6,
                        color: "#636b7f",
                      }}
                    >
                      {step.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 24px" }}
          >
            <div
              style={{
                background: "#fff",
                border: "1px solid #edf0f5",
                borderRadius: 28,
                padding: "26px 24px",
              }}
            >
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  textAlign: "center",
                  marginBottom: 24,
                }}
              >
                How it Works
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
                  gap: 18,
                }}
              >
                {serviceSteps.map((step) => (
                  <div
                    key={step.title}
                    style={{
                      border: "1px solid #edf0f5",
                      borderRadius: 24,
                      padding: "30px 24px",
                      minHeight: 250,
                      textAlign: "center",
                      boxShadow: "0 14px 34px rgba(25,35,68,0.06)",
                    }}
                  >
                    <div style={{ fontSize: 60, marginBottom: 20 }}>
                      {step.emoji}
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 800,
                        marginBottom: 10,
                      }}
                    >
                      {step.title}
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        lineHeight: 1.65,
                        color: "#636b7f",
                      }}
                    >
                      {step.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 24px" }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                gap: 16,
              }}
            >
              {[
                [
                  "4.8 app rating",
                  "Loved by customers for quick delivery and clean UI.",
                ],
                [
                  "Trusted brands",
                  "Aisles filled with familiar grocery and household names.",
                ],
                [
                  "Live order tracking",
                  "Track picking, packing and delivery from one place.",
                ],
                [
                  "Smart promotions",
                  "Dedicated offers, shelf callouts and re-order friendly layout.",
                ],
              ].map(([title, text]) => (
                <div
                  key={title}
                  style={{
                    background: "#fff",
                    border: "1px solid #edf0f5",
                    borderRadius: 24,
                    padding: "20px 18px",
                  }}
                >
                  <div
                    style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}
                  >
                    {title}
                  </div>
                  <div
                    style={{ fontSize: 14, lineHeight: 1.65, color: "#667085" }}
                  >
                    {text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 24px" }}
          >
            <div
              style={{
                background: "#fff",
                border: "1px solid #edf0f5",
                borderRadius: 28,
                padding: "26px 24px",
              }}
            >
              <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 20 }}>
                Trending Searches
              </div>
              <div style={{ display: "grid", gap: 16 }}>
                {Object.entries(trendingSearches).map(([label, items]) => (
                  <div
                    key={label}
                    style={{ fontSize: 16, lineHeight: 1.9, color: "#636b7f" }}
                  >
                    <span
                      style={{
                        color: "#101828",
                        fontWeight: 800,
                        marginRight: 12,
                      }}
                    >
                      {label}
                    </span>
                    {items.join(" | ")}
                  </div>
                ))}
              </div>

              <div
                style={{ fontSize: 28, fontWeight: 800, margin: "28px 0 20px" }}
              >
                Popular Searches
              </div>
              <div style={{ display: "grid", gap: 16 }}>
                {Object.entries(popularSearches).map(([label, items]) => (
                  <div
                    key={label}
                    style={{ fontSize: 16, lineHeight: 1.9, color: "#636b7f" }}
                  >
                    <span
                      style={{
                        color: "#101828",
                        fontWeight: 800,
                        marginRight: 12,
                      }}
                    >
                      {label}
                    </span>
                    {items.join(" | ")}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 24px" }}
          >
            <DownloadCta />
          </div>
        </>
      )}

      {isSearch && <div style={{ paddingBottom: 56 }}>{productSection}</div>}

      {!isSearch && (
        <div
          style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px 56px" }}
        >
          <FaqSection />
        </div>
      )}

      <style>{`
        @keyframes ticker { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(31,35,48,0.12); border-radius: 4px; }
        @media (max-width: 980px) {
          #products-section { padding-top: 0; }
        }
      `}</style>
    </div>
  );
}
