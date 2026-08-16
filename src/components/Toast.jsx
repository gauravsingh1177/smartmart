import { useCart } from "../context/CartContext";

const TOAST_STYLES = {
  success: {
    accent: "#0bce6b",
    background: "rgba(11,206,107,0.14)",
    border: "rgba(11,206,107,0.3)",
    icon: "✓",
  },
  error: {
    accent: "#fb7185",
    background: "rgba(244,63,94,0.14)",
    border: "rgba(244,63,94,0.3)",
    icon: "!",
  },
  info: {
    accent: "#60a5fa",
    background: "rgba(96,165,250,0.14)",
    border: "rgba(96,165,250,0.3)",
    icon: "i",
  },
};

export default function Toast() {
  const { toast } = useCart();
  const tone = TOAST_STYLES[toast?.type] || TOAST_STYLES.success;

  return (
    <div
      style={{
        position: "fixed",
        right: 20,
        bottom: 20,
        zIndex: 300,
        transform: toast ? "translateY(0)" : "translateY(18px)",
        opacity: toast ? 1 : 0,
        pointerEvents: "none",
        transition: "opacity .25s ease, transform .25s ease",
      }}
    >
      <div
        style={{
          minWidth: 280,
          maxWidth: 360,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 16px",
          borderRadius: 16,
          border: `1px solid ${tone.border}`,
          background: "rgba(255,255,255,0.97)",
          boxShadow: "0 18px 50px rgba(25,35,68,0.14)",
          fontFamily: "'Manrope','Segoe UI',sans-serif",
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: tone.background,
            color: tone.accent,
            fontSize: 16,
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {tone.icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#1f2330",
              marginBottom: 2,
            }}
          >
            SmartMart update
          </div>
          <div
            style={{
              fontSize: 12,
              lineHeight: 1.5,
              color: "#667085",
              wordBreak: "break-word",
            }}
          >
            {toast?.msg}
          </div>
        </div>
      </div>
    </div>
  );
}
