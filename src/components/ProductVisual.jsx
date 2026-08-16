const CATEGORY_STYLES = {
  fruits: {
    shape: "crate",
    gradient: "linear-gradient(180deg,#8fe3a8 0%,#2dac5d 100%)",
    accent: "#f7fff5",
    cap: "#24653f",
  },
  dairy: {
    shape: "carton",
    gradient: "linear-gradient(180deg,#fff9ed 0%,#ffd76c 100%)",
    accent: "#8a5b00",
    cap: "#fffef8",
  },
  staples: {
    shape: "bag",
    gradient: "linear-gradient(180deg,#faf3e2 0%,#c6a26d 100%)",
    accent: "#6a4723",
    cap: "#f6ebd8",
  },
  meat: {
    shape: "tray",
    gradient: "linear-gradient(180deg,#ffd5dc 0%,#f27b8d 100%)",
    accent: "#7a2331",
    cap: "#fff4f6",
  },
  snacks: {
    shape: "pouch",
    gradient: "linear-gradient(180deg,#ffb675 0%,#ff6a1f 100%)",
    accent: "#fff3ea",
    cap: "#b44307",
  },
  breakfast: {
    shape: "box",
    gradient: "linear-gradient(180deg,#ffe1cc 0%,#ff8c50 100%)",
    accent: "#fff5ef",
    cap: "#b44712",
  },
  beverages: {
    shape: "bottle",
    gradient: "linear-gradient(180deg,#ddf8ff 0%,#39b7de 100%)",
    accent: "#ecfcff",
    cap: "#0f6c86",
  },
  frozen: {
    shape: "tub",
    gradient: "linear-gradient(180deg,#e7efff 0%,#7199ff 100%)",
    accent: "#f6f9ff",
    cap: "#3e63c7",
  },
  household: {
    shape: "spray",
    gradient: "linear-gradient(180deg,#dffdf0 0%,#1fb97b 100%)",
    accent: "#f0fff8",
    cap: "#0b7c52",
  },
  personal: {
    shape: "bottle",
    gradient: "linear-gradient(180deg,#ffe3f0 0%,#ff6ea8 100%)",
    accent: "#fff5fa",
    cap: "#b72e64",
  },
  laundry: {
    shape: "pouch",
    gradient: "linear-gradient(180deg,#dce6ff 0%,#4d7fff 100%)",
    accent: "#f4f7ff",
    cap: "#2d57c7",
  },
  baby: {
    shape: "tin",
    gradient: "linear-gradient(180deg,#fff1df 0%,#ffb167 100%)",
    accent: "#fff9f2",
    cap: "#cf7c29",
  },
};

function PackShell({ shape, gradient, cap, children }) {
  const common = {
    position: "relative",
    background: gradient,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 18px 28px rgba(21,26,40,0.14)",
    overflow: "hidden",
  };

  if (shape === "bottle") {
    return (
      <div
        style={{
          ...common,
          width: 88,
          height: 138,
          borderRadius: "26px 26px 20px 20px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -12,
            width: 34,
            height: 22,
            borderRadius: 10,
            background: cap,
          }}
        />
        {children}
      </div>
    );
  }

  if (shape === "spray") {
    return (
      <div
        style={{
          ...common,
          width: 88,
          height: 132,
          borderRadius: "26px 26px 18px 18px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -14,
            width: 48,
            height: 28,
            borderRadius: "14px 14px 10px 10px",
            background: cap,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -2,
            right: 8,
            width: 14,
            height: 8,
            borderRadius: 4,
            background: "#f8fbff",
          }}
        />
        {children}
      </div>
    );
  }

  if (shape === "carton") {
    return (
      <div
        style={{
          ...common,
          width: 88,
          height: 134,
          borderRadius: 18,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            width: 88,
            height: 26,
            clipPath: "polygon(0 0,100% 0,82% 100%,18% 100%)",
            background: cap,
          }}
        />
        {children}
      </div>
    );
  }

  if (shape === "bag" || shape === "pouch") {
    return (
      <div
        style={{
          ...common,
          width: 92,
          height: 128,
          borderRadius: shape === "bag" ? 18 : 22,
          clipPath:
            shape === "bag"
              ? "polygon(9% 0,91% 0,100% 12%,96% 100%,4% 100%,0 12%)"
              : "polygon(12% 0,88% 0,96% 10%,100% 100%,0 100%,4% 10%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            right: 10,
            height: 8,
            borderRadius: 999,
            background: "rgba(255,255,255,0.45)",
          }}
        />
        {children}
      </div>
    );
  }

  if (shape === "box") {
    return (
      <div
        style={{
          ...common,
          width: 90,
          height: 126,
          borderRadius: 16,
        }}
      >
        {children}
      </div>
    );
  }

  if (shape === "tub") {
    return (
      <div
        style={{
          ...common,
          width: 102,
          height: 94,
          borderRadius: "22px 22px 28px 28px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -10,
            width: 108,
            height: 20,
            borderRadius: 12,
            background: cap,
          }}
        />
        {children}
      </div>
    );
  }

  if (shape === "tray") {
    return (
      <div
        style={{
          ...common,
          width: 108,
          height: 88,
          borderRadius: 26,
        }}
      >
        {children}
      </div>
    );
  }

  if (shape === "tin") {
    return (
      <div
        style={{
          ...common,
          width: 92,
          height: 118,
          borderRadius: 20,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            width: 100,
            height: 18,
            borderRadius: 10,
            background: cap,
          }}
        />
        {children}
      </div>
    );
  }

  return (
    <div
      style={{
        ...common,
        width: 106,
        height: 86,
        borderRadius: 24,
      }}
    >
      {children}
    </div>
  );
}

export default function ProductVisual({ product, scale = 1, size = "responsive" }) {
  const visual = CATEGORY_STYLES[product.cat] || CATEGORY_STYLES.snacks;
  const shortBrand = product.brand.split(" ")[0].toUpperCase();

  if (product.image) {
    const containerStyle = size === "responsive" 
      ? {
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 10px 26px rgba(21,26,40,0.08)",
          background: "#f7f9fb",
        }
      : {
          transform: `scale(${scale})`,
          transformOrigin: "center",
          position: "relative",
          width: 124,
          height: 124,
          borderRadius: 24,
          overflow: "hidden",
          boxShadow: "0 18px 32px rgba(21,26,40,0.14)",
          background: "#fff",
        };

    return (
      <div style={containerStyle}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.08) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            bottom: 10,
            borderRadius: 12,
            background: "rgba(255,255,255,0.88)",
            padding: "4px 8px",
            textAlign: "center",
            fontSize: 9,
            fontWeight: 900,
            color: "#1f2330",
            lineHeight: 1.2,
          }}
        >
          {shortBrand}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        transformOrigin: "center",
        position: "relative",
      }}
    >
      <PackShell shape={visual.shape} gradient={visual.gradient} cap={visual.cap}>
        <div
          style={{
            position: "absolute",
            inset: 10,
            borderRadius: 16,
            background: "rgba(255,255,255,0.18)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.24)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 20,
            left: 16,
            right: 16,
            fontSize: 14,
            fontWeight: 900,
            letterSpacing: "0.08em",
            color: visual.accent,
            textAlign: "center",
            textShadow: "0 1px 1px rgba(0,0,0,0.08)",
          }}
        >
          {shortBrand}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 18,
            left: 14,
            right: 14,
            minHeight: 30,
            borderRadius: 14,
            background: "rgba(255,255,255,0.82)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "4px 8px",
            textAlign: "center",
            color: "#263045",
            fontSize: 9.5,
            fontWeight: 800,
            lineHeight: 1.2,
          }}
        >
          {product.name.split(" ").slice(0, 2).join(" ")}
        </div>
        <div
          style={{
            position: "absolute",
            top: 42,
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: visual.shape === "tray" ? 38 : 32,
            filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.16))",
          }}
        >
          {product.emoji}
        </div>
      </PackShell>
    </div>
  );
}
