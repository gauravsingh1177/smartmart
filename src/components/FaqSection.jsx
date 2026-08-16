const FAQS = [
  {
    q: "How fast does SmartMart deliver?",
    a: "Most orders are delivered in around 10 minutes in supported areas, depending on inventory and store load.",
  },
  {
    q: "Can I search by brand or product type?",
    a: "Yes. The search bar works across product names, categories and brand names so it feels closer to a real grocery app.",
  },
  {
    q: "Do offers apply automatically?",
    a: "Some campaign offers are auto-applied, while others show a coupon code in the offers section for visibility.",
  },
];

export default function FaqSection() {
  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #edf0f5",
        borderRadius: 28,
        padding: "26px 24px",
      }}
    >
      <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 18 }}>Frequently Asked Questions</div>
      <div style={{ display: "grid", gap: 12 }}>
        {FAQS.map((item) => (
          <details
            key={item.q}
            style={{
              border: "1px solid #edf0f5",
              borderRadius: 18,
              padding: "16px 18px",
              background: "#fbfcfe",
            }}
          >
            <summary
              style={{
                cursor: "pointer",
                fontSize: 16,
                fontWeight: 800,
                color: "#1f2330",
                listStyle: "none",
              }}
            >
              {item.q}
            </summary>
            <div style={{ fontSize: 14, lineHeight: 1.7, color: "#667085", marginTop: 12 }}>
              {item.a}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
