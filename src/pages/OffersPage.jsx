import { offers } from "../data";
import { useProducts } from "../context/ProductsContext";
import DownloadCta from "../components/DownloadCta";
import FaqSection from "../components/FaqSection";
import ProductCard from "../components/ProductCard";

export default function OffersPage() {
  const { products } = useProducts();
  const dealProducts = products
    .filter((product) => product.disc > 0)
    .sort((a, b) => b.disc - a.disc);
  const expiryProducts = products.filter((product) => product.exp);

  return (
    <div
      style={{
        background: "#f6f7fb",
        minHeight: "100vh",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
        padding: "28px 0 60px",
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 20px" }}>
        <div style={{ marginBottom: 40 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#fff1df",
              border: "1px solid #ffd494",
              borderRadius: 24,
              padding: "7px 18px",
              fontSize: 12,
              fontWeight: 700,
              color: "#d97706",
              marginBottom: 20,
            }}
          >
            🔥 Limited Time Offers
          </div>
          <h1
            style={{
              fontSize: 42,
              fontWeight: 800,
              color: "#1f2330",
              letterSpacing: -1.5,
              marginBottom: 10,
            }}
          >
            Best Deals Today
          </h1>
          <p style={{ fontSize: 16, color: "#667085", maxWidth: 560 }}>
            The offers page now reads like a storefront campaign area with
            stronger promotional banners and discounted shelves.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
            gap: 16,
            marginBottom: 48,
          }}
        >
          {offers.map((offer) => (
            <div
              key={offer.id}
              style={{
                background: offer.gradient,
                borderRadius: 26,
                padding: "32px 28px",
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
                minHeight: 180,
                transition: ".25s",
                border: "1px solid rgba(255,255,255,0.55)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow =
                  "0 24px 56px rgba(25,35,68,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
              }}
            >
              <div
                style={{
                  position: "absolute",
                  right: -30,
                  bottom: -30,
                  width: 140,
                  height: 140,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.07)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 24,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: 60,
                  opacity: 0.2,
                }}
              >
                {offer.emoji}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: "#60687c",
                  fontWeight: 800,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                SmartMart Exclusive
              </div>
              <h3
                style={{
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#151a28",
                  marginBottom: 6,
                }}
              >
                {offer.title}
              </h3>
              <p
                style={{
                  fontSize: 13,
                  color: "#60687c",
                  marginBottom: 20,
                  lineHeight: 1.5,
                }}
              >
                {offer.subtitle}
              </p>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: 20,
                    padding: "7px 16px",
                    fontSize: 12,
                    fontWeight: 800,
                    color: offer.accent,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {offer.code === "AUTO" ? "✓ Auto applied" : `🎁 ${offer.code}`}
                </div>
                <span style={{ fontSize: 11, color: "#60687c" }}>
                  Tap to apply
                </span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <div
              style={{
                width: 4,
                height: 28,
                background: "linear-gradient(135deg,#ff2d73,#ff8cab)",
                borderRadius: 2,
              }}
            />
            <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1f2330" }}>
              Biggest Discounts
            </h2>
            <span
              style={{
                background: "#ffe9f1",
                color: "#ff2d73",
                fontSize: 11,
                fontWeight: 800,
                borderRadius: 8,
                padding: "4px 10px",
              }}
            >
              {dealProducts.length} items
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
              gap: 16,
            }}
          >
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        {expiryProducts.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div
                style={{
                  width: 4,
                  height: 28,
                  background: "linear-gradient(135deg,#f59e0b,#fcd34d)",
                  borderRadius: 2,
                }}
              />
              <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1f2330" }}>
                Near-Expiry Smart Deals
              </h2>
            </div>
            <div
              style={{
                background: "#fff9ef",
                border: "1px solid #ffe3b1",
                borderRadius: 16,
                padding: "14px 20px",
                marginBottom: 24,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 20 }}>🤖</span>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: "#d97706",
                  }}
                >
                  AI-Powered Pricing
                </div>
                <div style={{ fontSize: 12, color: "#667085" }}>
                  These items are close to their best-before date. Discounts are
                  applied automatically to reduce waste.
                </div>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
                gap: 16,
              }}
            >
              {expiryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 48, marginBottom: 24 }}>
          <DownloadCta />
        </div>

        <FaqSection />
      </div>
    </div>
  );
}
