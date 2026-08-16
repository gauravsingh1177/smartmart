const normalizeChartData = (input, valueKey, labelKey) => {
  if (Array.isArray(input)) return input;
  if (!input || typeof input !== "object") return [];

  if (Array.isArray(input.data)) return input.data;
  if (Array.isArray(input.items)) return input.items;
  if (Array.isArray(input.series)) return input.series;

  const labels = Array.isArray(input.labels) ? input.labels : [];
  const values = Array.isArray(input.values) ? input.values : [];
  if (labels.length && values.length) {
    return labels.map((label, index) => ({
      [labelKey]: label,
      [valueKey]: values[index],
    }));
  }

  return Object.entries(input)
    .map(([key, value]) => {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        return {
          [labelKey]: value[labelKey] || value.label || key,
          [valueKey]: value[valueKey] ?? value.value ?? value.amount ?? value.total ?? 0,
        };
      }

      return {
        [labelKey]: key,
        [valueKey]: value,
      };
    })
    .filter((entry) => entry && entry[labelKey] != null);
};

export default function SimpleChart({
  data = [],
  valueKey = "revenue",
  labelKey = "label",
  title = "",
  color = "#667eea",
  height = 160,
}) {
  const chartData = normalizeChartData(data, valueKey, labelKey);

  if (!chartData.length) {
    return <p style={{ color: "#666", fontSize: 13 }}>No chart data yet.</p>;
  }

  const max = Math.max(...chartData.map((d) => Number(d[valueKey] ?? d.value ?? 0)), 1);

  return (
    <div className="simple-chart">
      {title && <h4 style={{ margin: "0 0 10px", fontSize: 14 }}>{title}</h4>}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 6,
          height,
          padding: "8px 0",
        }}
      >
        {chartData.map((row, index) => {
          const value = Number(row[valueKey] ?? row.value ?? row.amount ?? row.total ?? 0);
          const pct = Math.max(4, (value / max) * 100);
          const label = row[labelKey] ?? row.label ?? row.name ?? row.category ?? row.period ?? `Item ${index + 1}`;
          return (
            <div
              key={`${label}-${index}`}
              title={`${label}: ${value.toLocaleString()}`}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                minWidth: 0,
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: 36,
                  height: `${pct}%`,
                  background: `linear-gradient(180deg, ${color}, ${color}99)`,
                  borderRadius: "6px 6px 2px 2px",
                  transition: "height 0.3s ease",
                }}
              />
              <span
                style={{
                  fontSize: 9,
                  color: "#6b7280",
                  textAlign: "center",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  width: "100%",
                }}
              >
                {String(label).slice(5) || label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
