import ProductVisual from "./ProductVisual";

export default function CategoryVisual({ category, products = [], compact = false, hovered = false }) {
  const items = products.slice(0, compact ? 2 : 3);

  if (category.image) {
    return (
      <div
        style={{
          height: compact ? 90 : 118,
          borderRadius: compact ? 20 : 24,
          position: "relative",
          overflow: "hidden",
          border: "1px solid #edf0f5",
        }}
      >
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transition: "transform .35s ease",
            transform: hovered ? "scale(1.08)" : "scale(1)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(17,24,39,0.28) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            bottom: 10,
            borderRadius: 14,
            background: "rgba(255,255,255,0.82)",
            padding: compact ? "5px 8px" : "6px 10px",
            textAlign: "center",
            fontSize: compact ? 9.5 : 10.5,
            fontWeight: 800,
            color: "#1f2330",
          }}
        >
          {category.name}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: compact ? 90 : 118,
        borderRadius: compact ? 20 : 24,
        background: `radial-gradient(circle at top left, ${category.accent}, transparent 44%), linear-gradient(180deg, ${category.bg}, #ffffff)`,
        border: "1px solid #edf0f5",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: compact ? 4 : 8,
        paddingBottom: compact ? 2 : 6,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 40%)",
        }}
      />
      {items.map((product, index) => (
        <div
          key={product.id}
          style={{
            transform: `translateY(${index % 2 === 0 ? 6 : 0}px) rotate(${index === 1 ? "-6deg" : index === 2 ? "6deg" : "-10deg"})`,
          }}
        >
          <ProductVisual product={product} scale={compact ? 0.42 : 0.52} />
        </div>
      ))}
    </div>
  );
}
