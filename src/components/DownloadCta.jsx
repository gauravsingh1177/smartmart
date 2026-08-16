export default function DownloadCta() {
  return (
    <section
      style={{
        background: "linear-gradient(135deg,#1d2438 0%,#30395a 55%,#4a4678 100%)",
        borderRadius: 30,
        padding: "28px 28px 24px",
        color: "#fff",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
        gap: 22,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -80,
          top: -80,
          width: 260,
          height: 260,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
        }}
      />
      <div>
        <div
          style={{
            display: "inline-flex",
            background: "rgba(255,255,255,0.12)",
            borderRadius: 999,
            padding: "8px 12px",
            fontSize: 12,
            fontWeight: 800,
            marginBottom: 16,
          }}
        >
          SmartMart App
        </div>
        <div
          style={{
            fontSize: "clamp(2rem,4vw,3.2rem)",
            lineHeight: 1.04,
            fontWeight: 900,
            letterSpacing: "-0.05em",
            maxWidth: 520,
            marginBottom: 12,
          }}
        >
          Groceries, offers and tracking in one fast app
        </div>
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.7,
            maxWidth: 520,
            color: "rgba(255,255,255,0.78)",
            marginBottom: 18,
          }}
        >
          Download the app for one-tap reorders, live delivery tracking, better
          member deals and a smoother checkout flow.
        </p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {["Google Play", "App Store"].map((store, index) => (
            <div
              key={store}
              style={{
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: 16,
                padding: "14px 16px",
                minWidth: 190,
                background: "rgba(255,255,255,0.07)",
              }}
            >
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                Download on
              </div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>
                {index === 0 ? "▶ " : " "}
                {store}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 280,
        }}
      >
        <div
          style={{
            width: 250,
            height: 500,
            maxHeight: "100%",
            borderRadius: 34,
            background: "linear-gradient(180deg,#0f1424,#222d4d)",
            padding: 14,
            boxShadow: "0 26px 50px rgba(0,0,0,0.28)",
            transform: "rotate(8deg)",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 24,
              background:
                "linear-gradient(180deg,#f8edff 0%,#fef6f9 38%,#ffffff 100%)",
              padding: 18,
              color: "#1f2330",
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
              <div style={{ fontWeight: 900, color: "#7c2ae8", fontSize: 22 }}>
                smartmart
              </div>
              <div style={{ fontSize: 13, fontWeight: 800 }}>10 min</div>
            </div>
            <div
              style={{
                borderRadius: 20,
                background: "#ffffff",
                boxShadow: "0 16px 30px rgba(28,36,70,0.08)",
                padding: 16,
                marginBottom: 14,
              }}
            >
              <div style={{ fontSize: 13, color: "#667085", marginBottom: 8 }}>
                Search for milk, atta, chips...
              </div>
              <div
                style={{
                  height: 10,
                  borderRadius: 999,
                  background: "linear-gradient(90deg,#f0d6ff,#ffd8e6)",
                }}
              />
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                ["Zero fees", "#efe1ff", "#7c3aed"],
                ["Everyday prices", "#dff9ff", "#0f8db3"],
                ["Fresh produce", "#e8f7eb", "#1f9b46"],
              ].map(([label, bg, color]) => (
                <div
                  key={label}
                  style={{
                    borderRadius: 18,
                    padding: "14px 16px",
                    background: bg,
                    color,
                    fontWeight: 800,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
