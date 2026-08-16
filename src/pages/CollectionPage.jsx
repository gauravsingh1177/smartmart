import ProductCard from "../components/ProductCard";

export default function CollectionPage({ collection }) {
  if (!collection) return null;

  return (
    <div
      style={{
        background: "#f6f7fb",
        minHeight: "100vh",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
        color: "#1f2330",
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "24px 20px 56px" }}>
        <div
          style={{
            background: "#fff",
            border: "1px solid #edf0f5",
            borderRadius: 28,
            padding: "26px 24px 30px",
          }}
        >
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                display: "inline-flex",
                borderRadius: 999,
                background: "#f8edff",
                color: "#7c2ae8",
                padding: "8px 14px",
                fontSize: 12,
                fontWeight: 800,
                marginBottom: 14,
              }}
            >
              Collection View
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(2rem,5vw,3.2rem)",
                fontWeight: 900,
                letterSpacing: "-0.05em",
                color: "#172033",
              }}
            >
              {collection.title}
            </h1>
            <p
              style={{
                margin: "10px 0 0",
                fontSize: 15,
                lineHeight: 1.7,
                color: "#667085",
                maxWidth: 760,
              }}
            >
              {collection.description ||
                `Showing all products from the ${collection.title} section.`}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))",
              gap: 16,
            }}
          >
            {collection.items.map((product) => (
              <ProductCard key={`${collection.title}-${product.id}`} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
