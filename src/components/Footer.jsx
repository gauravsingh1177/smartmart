import { footerColumns } from "../data";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid #e9edf4",
        background: "#fff",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "42px 20px 54px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 26,
        }}
      >
        <div style={{ maxWidth: 440 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "linear-gradient(135deg,#ff5a85,#ff2d73)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 12px 26px rgba(255,45,115,0.18)",
                fontSize: 18,
                color: "#fff",
                fontWeight: 800,
              }}
            >
              S
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#ff2d73" }}>
                SmartMart
              </div>
              <div style={{ fontSize: 12, color: "#7b8fa8" }}>
                Grocery marketplace private limited
              </div>
            </div>
          </div>
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.8,
              color: "#7b8fa8",
              marginBottom: 16,
            }}
          >
            Crafted with a marketplace-style frontend inspired by real
            quick-commerce experiences: fast browsing, clear merchandising, and
            a trustworthy checkout flow.
          </p>
          <div
            style={{
              display: "flex",
              gap: 14,
              fontSize: 26,
              color: "#8d8fa4",
              marginBottom: 12,
            }}
          >
            <span>◎</span>
            <span>𝕏</span>
            <span>f</span>
            <span>in</span>
          </div>
          <div style={{ fontSize: 13, color: "#9aa1b3", lineHeight: 1.7 }}>
            © SmartMart Marketplace Private Limited
            <br />
            FSSAI lic no: 11224999000872
          </div>
        </div>

        {footerColumns.map((column, index) => (
          <div
            key={index}
            style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 10 }}
          >
            {column.map((link) => (
              <span
                key={link}
                style={{ fontSize: 15, color: "#1f2330", lineHeight: 1.45 }}
              >
                {link}
              </span>
            ))}
          </div>
        ))}

        <div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: "#1f2330",
              marginBottom: 16,
            }}
          >
            Download App
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            {["Get it on play store", "Get it on app store"].map((label, index) => (
              <div
                key={label}
                style={{
                  border: "1px solid #dbe0ea",
                  borderRadius: 14,
                  padding: "18px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <span style={{ fontSize: 24 }}>{index === 0 ? "▶" : ""}</span>
                <span
                  style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
