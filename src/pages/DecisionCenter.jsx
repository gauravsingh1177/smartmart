import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { isStaffRole } from "../utils/roles";
import SimpleChart from "../components/SimpleChart";
import "./DecisionCenter.css";

const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

export default function DecisionCenter({ setPage }) {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [sales, setSales] = useState(null);
  const [bundles, setBundles] = useState(null);
  const [promotions, setPromotions] = useState(null);
  const [selectedForecast, setSelectedForecast] = useState(null);
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [msg, setMsg] = useState("");

  const revenueChartData =
    sales?.daily?.length
      ? sales.daily.slice(-14)
      : Array.from({ length: 7 }, (_, index) => {
          const nextWeekRevenue = Number(data?.revenueForecast?.nextWeek || 0);
          const dailyBase = Math.max(0, Math.round(nextWeekRevenue / 7));
          const growth = Number(data?.revenueForecast?.growthTrend || 0);
          const factor = 1 + growth / 100 * ((index - 3) / 6);
          return {
            label: `Day ${index + 1}`,
            revenue: Math.max(0, Math.round(dailyBase * factor)),
          };
        });

  const categoryChartData = useCallback(() => {
    if (sales?.categoryPerformance?.length) {
      return sales.categoryPerformance.slice(0, 8);
    }

    const grouped = new Map();
    (promotions?.promotions || []).forEach((promotion) => {
      const key = promotion.category || "general";
      grouped.set(key, (grouped.get(key) || 0) + Number(promotion.salesVelocity || 1));
    });

    if (!grouped.size) {
      return [];
    }

    return [...grouped.entries()]
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [promotions?.promotions, sales?.categoryPerformance]);

  const load = useCallback(async () => {
    if (!token || !isStaffRole(user?.role)) return;
    setLoading(true);
    try {
      const [dc, sa, br, pr] = await Promise.allSettled([
        fetch("/api/business/decision-center", { headers: authHeaders(token) }),
        fetch("/api/business/sales-analytics", { headers: authHeaders(token) }),
        fetch("/api/business/recommendations/apriori", { headers: authHeaders(token) }),
        fetch("/api/business/dynamic-promotions", { headers: authHeaders(token) }),
      ]);

      const settledJson = async (entry) => {
        if (entry.status !== "fulfilled") return null;
        const response = entry.value;
        if (!response.ok) return null;
        return response.json();
      };

      const [dcJson, saJson, brJson, prJson] = await Promise.all([
        settledJson(dc),
        settledJson(sa),
        settledJson(br),
        settledJson(pr),
      ]);

      setData(dcJson);
      setSales(saJson);
      setBundles(brJson);
      setPromotions(prJson);
      if (!dcJson && !saJson && !brJson && !prJson) {
        setMsg("No AI data could be loaded right now.");
      } else {
        setMsg("");
      }
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, user?.role]);

  useEffect(() => {
    load();
  }, [load]);

  const openForecast = async (productId) => {
    try {
      const res = await fetch(`/api/business/demand-forecast/${productId}`, {
        headers: authHeaders(token),
      });
      const json = await res.json();
      if (res.ok) {
        setSelectedForecast(json);
      } else {
        setMsg(json.message || "Unable to load forecast detail.");
      }
    } catch (error) {
      setMsg(error.message);
    }
  };

  const openInsight = (title, details, meta = {}) => {
    setSelectedInsight({ title, details, meta });
  };

  if (!isStaffRole(user?.role)) {
    return (
      <div style={{ padding: 24 }}>
        <h2>Access denied</h2>
        <p>Staff role required for AI Decision Center.</p>
      </div>
    );
  }

  return (
    <div className="decision-center">
      <div className="dc-header">
        {setPage && (
          <button type="button" className="dc-back" onClick={() => setPage("admin")}>
            ← Admin
          </button>
        )}
        <div>
          <h1>AI Decision Center</h1>
          <p>Your AI business manager — daily recommendations, forecasts, and alerts.</p>
        </div>
        <button type="button" className="dc-refresh" onClick={load} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      {msg && <p className="dc-msg">{msg}</p>}

      {loading && !data && <p className="dc-loading">Building decisions from live data…</p>}
      {!loading && !data && (
        <div className="dc-empty-state">
          <h2>AI Decision Center is waiting for data</h2>
          <p>
            Rebuild AI analytics, place a few orders, and refresh this page to generate live
            recommendations.
          </p>
        </div>
      )}

      {data && (
        <>
          <div className="dc-kpi-grid">
            <button
              type="button"
              className="dc-kpi dc-kpi-button"
              onClick={() =>
                openInsight("Revenue forecast", [
                  `Next week forecast: ₹${data.revenueForecast?.nextWeek?.toLocaleString() || 0}`,
                  `Confidence: ${data.revenueForecast?.confidence || 0}%`,
                  `Growth trend: ${data.revenueForecast?.growthTrend || 0}%`,
                ])
              }
            >
              <span>Revenue forecast (week)</span>
              <strong>₹{data.revenueForecast?.nextWeek?.toLocaleString()}</strong>
              <small>{data.revenueForecast?.confidence}% confidence</small>
            </button>
            <button
              type="button"
              className="dc-kpi dc-kpi-button"
              onClick={() =>
                openInsight("Expected profit", [
                  `Projected profit: ₹${data.expectedProfit?.toLocaleString() || 0}`,
                  `This uses the same week-ahead demand and margin model as the revenue forecast.`,
                ])
              }
            >
              <span>Expected profit</span>
              <strong>₹{data.expectedProfit?.toLocaleString()}</strong>
              <small>Growth {data.revenueForecast?.growthTrend}%</small>
            </button>
            <button
              type="button"
              className="dc-kpi dc-kpi-button"
              onClick={() =>
                openInsight("Orders today", [
                  `Orders today: ${data.orders?.today ?? 0}`,
                  `Pending right now: ${data.orders?.pending ?? 0}`,
                ])
              }
            >
              <span>Orders today</span>
              <strong>{data.orders?.today ?? 0}</strong>
              <small>{data.orders?.pending ?? 0} pending</small>
            </button>
            <button
              type="button"
              className="dc-kpi dc-kpi-button warn"
              onClick={() =>
                openInsight("Low stock SKUs", [
                  `Low stock: ${data.inventorySummary?.lowStock ?? 0}`,
                  `Out of stock: ${data.inventorySummary?.outOfStock ?? 0}`,
                ])
              }
            >
              <span>Low stock SKUs</span>
              <strong>{data.inventorySummary?.lowStock ?? 0}</strong>
              <small>{data.inventorySummary?.outOfStock ?? 0} out of stock</small>
            </button>
          </div>

          <div className="dc-grid">
            <section className="dc-panel">
              <h2>Today&apos;s restock</h2>
              {data.todaysRecommendations?.restock?.length ? (
                <ul className="dc-list">
                  {data.todaysRecommendations.restock.map((item) => (
                    <li key={item.productId}>
                      <button
                        type="button"
                        className="dc-link"
                        onClick={() => openForecast(item.productId)}
                      >
                        {item.productName}
                      </button>
                      <span>
                        Buy {item.quantity} ({item.urgency})
                      </span>
                      <small>{item.reason}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dc-empty">No urgent restock.</p>
              )}
            </section>

            <section className="dc-panel">
              <h2>Promotions</h2>
              <ul className="dc-list">
                {(promotions?.promotions || data.todaysRecommendations?.promotions || [])
                  .slice(0, 5)
                  .map((p) => (
                    <li key={p.productId || p.productName}>
                      <button
                        type="button"
                        className="dc-list-button"
                        onClick={() =>
                          openInsight(`Promotion · ${p.productName}`, [
                            p.offer || "Promotion available",
                            p.reason || p.expectedImpact || "AI generated this promotion based on current selling behavior.",
                            p.productId ? "Open demand forecast from Today’s restock for deeper stock planning." : "",
                          ].filter(Boolean))
                        }
                      >
                        <strong>{p.productName}</strong>
                        <span>{p.offer}</span>
                        <small>{p.reason || p.expectedImpact}</small>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>

            <section className="dc-panel">
              <h2>Risk alerts</h2>
              <ul className="dc-list alert">
                {(data.todaysRecommendations?.riskAlerts || []).map((a, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className="dc-list-button"
                      onClick={() =>
                        openInsight(`Risk alert ${i + 1}`, [
                          a.message,
                          a.reason || "This alert was generated from current demand, stock, or expiry signals.",
                          a.nextAction || "Review product placement, offer support, and stock coverage for this item.",
                        ])
                      }
                    >
                      {a.message}
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="dc-panel">
              <h2>AI insights</h2>
              <ul className="dc-list">
                {(data.insights || []).map((ins, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className="dc-list-button"
                      onClick={() =>
                        openInsight(`${ins.type} insight`, [
                          ins.message,
                          `Severity: ${ins.severity}`,
                          `Confidence: ${ins.confidence}%`,
                        ])
                      }
                    >
                      <span className={`dc-badge ${ins.severity}`}>{ins.type}</span>
                      {ins.message}
                      <small>Confidence {ins.confidence}%</small>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="dc-grid">
            <section className="dc-panel wide">
              <h2>Revenue trend</h2>
              <SimpleChart
                data={revenueChartData}
                valueKey="revenue"
                labelKey="label"
                color="#7c2ae8"
              />
            </section>
            <section className="dc-panel wide">
              <h2>Category performance</h2>
              <SimpleChart
                data={categoryChartData()}
                valueKey="revenue"
                labelKey="category"
                color="#ff2d73"
              />
            </section>
          </div>

          <section className="dc-panel wide">
            <h2>Market basket (Apriori)</h2>
            <div className="dc-bundles">
              {(bundles?.bundles || data.todaysRecommendations?.bundles || []).map((b, i) => (
                <button
                  key={i}
                  type="button"
                  className="dc-bundle-card dc-card-button"
                  onClick={() =>
                    openInsight(`${b.primary} + ${b.recommended}`, [
                      b.message,
                      `Confidence: ${b.confidence}%`,
                      `Support: ${b.support}%`,
                    ])
                  }
                >
                  <strong>{b.primary} → {b.recommended}</strong>
                  <p>{b.message}</p>
                  <small>{b.confidence}% confidence · {b.support}% support</small>
                </button>
              ))}
            </div>
          </section>

          <section className="dc-panel wide">
            <h2>Customer clusters (K-Means)</h2>
            <div className="dc-clusters">
              {(data.customerClusters || []).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className="dc-cluster dc-card-button"
                  onClick={() =>
                    openInsight(c.name, [
                      `${c.count} customers in this group.`,
                      `Average spend: ₹${c.avgSpend?.toLocaleString() || 0}`,
                      "Use this cluster for personalized offers and placement decisions.",
                    ])
                  }
                >
                  <h4>{c.name}</h4>
                  <p>{c.count} customers</p>
                  <small>Avg spend ₹{c.avgSpend?.toLocaleString()}</small>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {selectedForecast && (
        <div className="dc-modal-backdrop" onClick={() => setSelectedForecast(null)}>
          <div className="dc-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="dc-modal-close" onClick={() => setSelectedForecast(null)}>
              ×
            </button>
            <h2>{selectedForecast.productName}</h2>
            <p>
              <strong>Predicted demand (week):</strong> {selectedForecast.predictedDemandNextWeek}
            </p>
            <p>
              <strong>Confidence:</strong> {selectedForecast.confidence}%
            </p>
            <p>
              <strong>Recommended purchase:</strong> {selectedForecast.recommendedPurchase} units
            </p>
            <p>{selectedForecast.explanation}</p>
            <h4>Explainable AI reasoning</h4>
            <ul>
              {(selectedForecast.reasoning || []).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
            <p>
              <small>
                Models: {selectedForecast.linearRegression?.modelUsed} +{" "}
                {selectedForecast.randomForest?.modelUsed}
              </small>
            </p>
          </div>
        </div>
      )}

      {selectedInsight && (
        <div className="dc-modal-backdrop" onClick={() => setSelectedInsight(null)}>
          <div className="dc-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="dc-modal-close" onClick={() => setSelectedInsight(null)}>
              ×
            </button>
            <h2>{selectedInsight.title}</h2>
            <ul>
              {(selectedInsight.details || []).map((line, index) => (
                <li key={`${selectedInsight.title}-${index}`}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
