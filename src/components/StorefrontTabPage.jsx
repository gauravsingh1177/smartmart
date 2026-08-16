import { useMemo, useState } from "react";
import DownloadCta from "./DownloadCta";
import FaqSection from "./FaqSection";
import ProductCard from "./ProductCard";

const FILTERS = ["All", "Top Rated", "Offers", "Budget", "New"];

export default function StorefrontTabPage({ config, searchQuery, onBack }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [showAll, setShowAll] = useState(false);

  const filteredItems = useMemo(() => {
    let items = config.items || [];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter((item) => {
        const searchableText = [
          item.name,
          item.brand,
          item.sub,
          item.description,
          item.cat,
          item.category,
          ...(item.tags || []),
        ]
          .join(" ")
          .toLowerCase();
        return searchableText.includes(q);
      });
    }

    if (activeFilter === "Top Rated") items = items.filter((item) => item.rating >= 4.7);
    if (activeFilter === "Offers") items = items.filter((item) => item.disc > 10);
    if (activeFilter === "Budget") items = items.filter((item) => item.price <= 299);
    if (activeFilter === "New") items = items.filter((item) => item.tags?.includes("new"));

    return showAll ? items : items.slice(0, 8);
  }, [activeFilter, config.items, searchQuery, showAll]);

  return (
    <div
      style={{
        background: "#f6f7fb",
        minHeight: "100vh",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "22px 20px 56px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 16,
            color: "#667085",
            fontSize: 14,
          }}
        >
          <button
            type="button"
            onClick={() => onBack?.()}
            style={{
              border: "1px solid #e5e7eb",
              background: "#fff",
              borderRadius: 10,
              padding: "8px 12px",
              cursor: "pointer",
              fontWeight: 700,
              color: "#344054",
            }}
          >
            ← Back
          </button>
          <span
            style={{ cursor: "pointer" }}
            onClick={() => onBack?.()}
          >
            Home
          </span>
          <span>›</span>
          <span style={{ color: "#111827", fontWeight: 700 }}>{config.title}</span>
          <span>›</span>
          <span style={{ color: "#111827", fontWeight: 700 }}>
            {activeFilter}
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
            gap: 18,
            marginBottom: 22,
          }}
        >
          {config.hero.map((card) => (
            <div
              key={card.title}
              style={{
                borderRadius: 30,
                padding: "32px 28px",
                minHeight: 220,
                background: card.gradient,
                border: "1px solid rgba(255,255,255,0.6)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  right: -36,
                  bottom: -26,
                  width: 150,
                  height: 150,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.38)",
                }}
              />
              <div
                style={{
                  display: "inline-flex",
                  padding: "8px 12px",
                  borderRadius: 999,
                  background: "#fff",
                  color: card.accent,
                  fontSize: 12,
                  fontWeight: 800,
                  marginBottom: 16,
                }}
              >
                {config.title}
              </div>
              <div
                style={{
                  fontSize: "clamp(2rem,4vw,3rem)",
                  lineHeight: 1.02,
                  letterSpacing: "-0.05em",
                  fontWeight: 900,
                  color: "#172033",
                  maxWidth: 420,
                  marginBottom: 12,
                }}
              >
                {card.title}
              </div>
              <div style={{ fontSize: 16, lineHeight: 1.7, color: "#5f687d", maxWidth: 420 }}>
                {card.subtitle}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid #edf0f5",
            borderRadius: 28,
            padding: "24px 22px 28px",
            marginBottom: 22,
          }}
        >
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: "-0.04em", color: "#172033", marginBottom: 8 }}>
              {config.title}
            </div>
            <div style={{ fontSize: 15, lineHeight: 1.7, color: "#667085", maxWidth: 720 }}>
              {config.description}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginBottom: 18,
            }}
          >
            {FILTERS.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                style={{
                  border: "1px solid #e8ecf4",
                  borderRadius: 999,
                  background: activeFilter === filter ? "#172033" : "#f8f9fc",
                  color: activeFilter === filter ? "#fff" : "#667085",
                  padding: "10px 16px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {filter}
              </button>
            ))}
          </div>

          {filteredItems.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "64px 20px",
                color: "#667085",
                fontSize: 15,
              }}
            >
              No items found for this tab yet.
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
                  gap: 16,
                }}
              >
                {filteredItems.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}>
                <button
                  onClick={() => setShowAll((value) => !value)}
                  style={{
                    border: "none",
                    borderRadius: 16,
                    background: "#ff2d73",
                    color: "#fff",
                    padding: "14px 24px",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: "0 14px 28px rgba(255,45,115,0.18)",
                  }}
                >
                  {showAll ? "Show less" : "See all products"}
                </button>
              </div>
            </>
          )}
        </div>

        <div style={{ marginBottom: 22 }}>
          <DownloadCta />
        </div>

        <FaqSection />
      </div>
    </div>
  );
}
