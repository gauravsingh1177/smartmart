import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { isStaffRole } from "../utils/roles";
import "./AIAnalytics.css";

const authHeaders = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {};

const formatPageLabel = (url = "") =>
  String(url)
    .replace(/^\/app\//, "")
    .replace(/\//g, " › ")
    .replace(/-/g, " ") || "home";

const AIAnalytics = ({ setPage }) => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [tabLoading, setTabLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [pageHeatmap, setPageHeatmap] = useState([]);
  const [layoutSuggestions, setLayoutSuggestions] = useState(null);
  const [customerSegments, setCustomerSegments] = useState(null);
  const [inventoryForecasts, setInventoryForecasts] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [refreshMsg, setRefreshMsg] = useState(null);
  const [segmentsError, setSegmentsError] = useState("");
  const [selectedProductInsight, setSelectedProductInsight] = useState(null);
  const [selectedPageDetail, setSelectedPageDetail] = useState(null);
  const [campaignMsg, setCampaignMsg] = useState("");
  const [broadcastingId, setBroadcastingId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    if (!token || !isStaffRole(user?.role)) return null;
    const response = await fetch("/api/analytics/dashboard-summary", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Dashboard failed");
    setDashboardData(data);
    return data;
  }, [token, user?.role]);

  const fetchHeatmapData = useCallback(async () => {
    if (!token) return [];
    const response = await fetch("/api/analytics/heatmap", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    const rows = Array.isArray(data) ? data : [];
    setHeatmapData(rows);
    return rows;
  }, [token]);

  const fetchPageHeatmap = useCallback(async () => {
    if (!token) return [];
    const response = await fetch("/api/analytics/page-digital-heatmap", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    const rows = Array.isArray(data) ? data : [];
    setPageHeatmap(rows);
    return rows;
  }, [token]);

  const fetchLayoutSuggestions = useCallback(async () => {
    if (!token || !isStaffRole(user?.role)) return null;
    const response = await fetch("/api/analytics/store-layout-suggestions", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Layout failed");
    setLayoutSuggestions(data);
    return data;
  }, [token, user?.role]);

  const fetchSegments = useCallback(async () => {
    if (!token) return null;
    setSegmentsError("");
    const response = await fetch("/api/analytics/customer-segments", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to load customer segments");
    setCustomerSegments(data);
    return data;
  }, [token]);

  const fetchForecasts = useCallback(async () => {
    if (!token) return null;
    const response = await fetch("/api/analytics/inventory-forecasts", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to load inventory forecasts");
    }
    setInventoryForecasts(data);
    return data;
  }, [token]);

  const fetchCampaigns = useCallback(async () => {
    if (!token || !isStaffRole(user?.role)) return [];
    const response = await fetch("/api/analytics/marketing-campaigns", {
      headers: authHeaders(token),
    });
    const data = await response.json();
    const rows = Array.isArray(data) ? data : [];
    setCampaigns(rows);
    return rows;
  }, [token, user?.role]);

  const refreshAllData = useCallback(async () => {
    await Promise.all([
      fetchDashboardData(),
      fetchHeatmapData(),
      fetchPageHeatmap(),
      fetchLayoutSuggestions(),
      fetchSegments(),
      fetchForecasts(),
      fetchCampaigns(),
    ]);
  }, [
    fetchDashboardData,
    fetchHeatmapData,
    fetchPageHeatmap,
    fetchLayoutSuggestions,
    fetchSegments,
    fetchForecasts,
    fetchCampaigns,
  ]);

  const runAiRefresh = async () => {
    if (!token || !isStaffRole(user?.role)) return;
    setRefreshing(true);
    setRefreshMsg(null);
    try {
      const res = await fetch("/api/analytics/refresh-ai", {
        method: "POST",
        headers: authHeaders(token),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Refresh failed");
      setRefreshMsg(data.message || "AI refreshed.");
      await refreshAllData();
    } catch (e) {
      setRefreshMsg(e.message);
    } finally {
      setRefreshing(false);
    }
  };

  const loadProductInsight = async (productId) => {
    if (!productId || !token) return;
    setTabLoading(true);
    try {
      const res = await fetch(`/api/analytics/admin/product-insight/${productId}`, {
        headers: authHeaders(token),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Insight failed");
      setSelectedProductInsight(data);
    } catch (e) {
      setSelectedProductInsight({
        product: { id: productId, name: `Product #${productId}` },
        suggestions: [e.message],
        analytics: null,
      });
    } finally {
      setTabLoading(false);
    }
  };

  const broadcastCampaign = async (campaignId) => {
    if (!token) return;
    setBroadcastingId(campaignId);
    setCampaignMsg("");
    try {
      const res = await fetch(
        `/api/analytics/marketing-campaigns/${campaignId}/broadcast`,
        { method: "POST", headers: authHeaders(token) },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Send failed");
      setCampaignMsg(data.message || "Campaign sent.");
      await fetchCampaigns();
    } catch (e) {
      setCampaignMsg(e.message);
    } finally {
      setBroadcastingId(null);
    }
  };

  const runTabFetch = useCallback(async (tab) => {
    setTabLoading(true);
    try {
      if (tab === "dashboard") await fetchDashboardData();
      if (tab === "heatmap") await fetchHeatmapData();
      if (tab === "pages") await fetchPageHeatmap();
      if (tab === "layout") await fetchLayoutSuggestions();
      if (tab === "segments") await fetchSegments();
      if (tab === "inventory") await fetchForecasts();
      if (tab === "campaigns") await fetchCampaigns();
    } catch (e) {
      setRefreshMsg(e.message);
      if (tab === "segments") setSegmentsError(e.message);
    } finally {
      setTabLoading(false);
    }
  }, [
    fetchCampaigns,
    fetchDashboardData,
    fetchForecasts,
    fetchHeatmapData,
    fetchLayoutSuggestions,
    fetchPageHeatmap,
    fetchSegments,
  ]);

  useEffect(() => {
    if (isStaffRole(user?.role)) {
      runTabFetch("dashboard");
    }
  }, [runTabFetch, user?.role]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedProductInsight(null);
    setSelectedPageDetail(null);
    runTabFetch(tab);
  };

  if (!isStaffRole(user?.role)) {
    return (
      <div className="ai-analytics" style={{ padding: 24 }}>
        <h1>AI Analytics</h1>
        <p>Admin access is required.</p>
      </div>
    );
  }

  return (
    <div className="ai-analytics">
      {setPage && (
        <button
          type="button"
          onClick={() => setPage("admin")}
          className="ai-back-btn"
        >
          ← Back to admin
        </button>
      )}
      <h1>AI Analytics &amp; Intelligence</h1>
      <p className="ai-intro">
        Inventory forecasts, customer segments, heatmaps, page movement, layout
        hints, and SMS campaigns — rebuilt from live MongoDB data.
      </p>
      <div className="ai-toolbar">
        <button
          type="button"
          className="ai-refresh-btn"
          onClick={runAiRefresh}
          disabled={refreshing}
        >
          {refreshing ? "Rebuilding…" : "Rebuild AI (inventory + segments + analytics)"}
        </button>
        <button
          type="button"
          className="ai-secondary-btn"
          onClick={() => runTabFetch(activeTab)}
          disabled={tabLoading}
        >
          Refresh tab
        </button>
        {refreshMsg && <span className="ai-status-msg">{refreshMsg}</span>}
      </div>

      <div className="ai-tabs">
        {[
          ["dashboard", "Dashboard"],
          ["heatmap", "Product heatmap"],
          ["pages", "Page / movement map"],
          ["layout", "Offer zones & layout"],
          ["segments", "Customer segments"],
          ["inventory", "Inventory forecast"],
          ["campaigns", "Marketing / SMS"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? "active" : ""}
            onClick={() => handleTabChange(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tabLoading && <div className="loading">Loading…</div>}

      {activeTab === "dashboard" && dashboardData && !tabLoading && (
        <div className="content-section">
          <h2>AI dashboard</h2>
          <div className="dashboard-grid">
            <div className="metric-card">
              <h3>Catalog products</h3>
              <p className="metric-value">{dashboardData.totalProducts}</p>
            </div>
            <div className="metric-card">
              <h3>Tracked SKUs</h3>
              <p className="metric-value">{dashboardData.trackedSkus ?? "—"}</p>
            </div>
            <div className="metric-card">
              <h3>Segmented customers</h3>
              <p className="metric-value">{dashboardData.totalCustomers}</p>
            </div>
            <div className="metric-card">
              <h3>At-risk customers</h3>
              <p className="metric-value warning">
                {dashboardData.atRiskCustomers}
              </p>
            </div>
            <div className="metric-card">
              <h3>High stockout risk</h3>
              <p className="metric-value danger">
                {dashboardData.highStockoutRisk}
              </p>
            </div>
            <div className="metric-card">
              <h3>Active campaigns</h3>
              <p className="metric-value">{dashboardData.activeCampaigns}</p>
            </div>
            <div className="metric-card">
              <h3>Avg conversion</h3>
              <p className="metric-value">
                {((dashboardData.avgConversionRate || 0) * 100).toFixed(2)}%
              </p>
            </div>
          </div>
          {dashboardData.topProducts?.length > 0 && (
            <div className="top-products">
              <h3>Top sellers &amp; engagement</h3>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Views</th>
                    <th>Clicks</th>
                    <th>Purchases</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.topProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="clickable-row"
                      onClick={() => loadProductInsight(product.productId)}
                    >
                      <td>{product.productName}</td>
                      <td>{product.viewCount ?? 0}</td>
                      <td>{product.clickCount ?? 0}</td>
                      <td>{product.purchaseCount ?? 0}</td>
                      <td>
                        <span className={`trend ${product.trend || "stable"}`}>
                          {product.trend || "stable"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "heatmap" && !tabLoading && (
        <div className="content-section">
          <h2>Product engagement heatmap</h2>
          <p className="section-hint">
            Click any tile for full AI product insight, placement, and campaign ideas.
          </p>
          {!heatmapData.length && (
            <p className="empty-note">
              No engagement yet — browse the storefront, then click Rebuild AI.
            </p>
          )}
          <div className="heatmap-container">
            {heatmapData.map((item) => (
              <button
                type="button"
                key={`${item.productId || item.product}-${item.product}`}
                className={`heatmap-item heatmap-clickable ${item.hotness}`}
                style={{
                  backgroundColor:
                    item.hotness === "hot"
                      ? "#ff4444"
                      : item.hotness === "warm"
                        ? "#ffaa00"
                        : "#4488ff",
                }}
                onClick={() => loadProductInsight(item.productId)}
              >
                <h4>{item.product}</h4>
                <p>Category: {item.category || "—"}</p>
                <p>Clicks: {item.clicks}</p>
                <p>Views: {item.views}</p>
                <p>
                  Conversion: {((item.conversionRate || 0) * 100).toFixed(1)}%
                </p>
                <span className="hotness-badge">
                  {item.hotness?.toUpperCase()}
                </span>
                <span className="tile-cta">View details →</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === "pages" && !tabLoading && (
        <div className="content-section">
          <h2>Page-level digital movement</h2>
          <p className="section-hint">
            Tracks in-app navigation (home tabs, categories, offers). Click a page for breakdown.
          </p>
          {!pageHeatmap.length && (
            <p className="empty-note">
              Navigate the storefront to collect page signals, then refresh.
            </p>
          )}
          <div className="page-map-grid">
            {pageHeatmap.map((row) => (
              <button
                type="button"
                key={row.pageUrl}
                className={`page-map-tile ${row.hotness}`}
                onClick={() => setSelectedPageDetail(row)}
              >
                <h4>{formatPageLabel(row.pageUrl)}</h4>
                <p className="page-url">{row.pageUrl}</p>
                <p>
                  {row.clicks} clicks · {row.views} views
                </p>
                <p>
                  {row.hovers} hovers · {row.scrolls} scrolls
                </p>
                <span className="hotness-badge">{row.hotness?.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === "layout" && !tabLoading && (
        <div className="content-section">
          <h2>Store layout &amp; offer zones</h2>
          {!layoutSuggestions ? (
            <p className="empty-note">Loading layout hints…</p>
          ) : (
            <>
              <div className="layout-cards">
                <div className="layout-card">
                  <h3>Top pages (footfall)</h3>
                  <ul>
                    {(layoutSuggestions.topPages || []).map((p) => (
                      <li key={p._id}>
                        {formatPageLabel(p._id)} — {p.engagement} events
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="layout-card">
                  <h3>Top products (clicks)</h3>
                  <ul>
                    {(layoutSuggestions.topProducts || []).map((p) => (
                      <li key={p.productName}>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => loadProductInsight(p.productId)}
                        >
                          {p.productName}
                        </button>{" "}
                        ({p.category}) — {p.clickCount} clicks
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <h3>AI placement suggestions</h3>
              <ul className="layout-suggestions">
                {(layoutSuggestions.suggestions || []).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
              <h3>AI-generated offers</h3>
              <div className="campaigns-list">
                {(layoutSuggestions.generatedOffers || []).map((offer) => (
                  <div key={`${offer.productId}-${offer.offer}`} className="campaign-card">
                    <h3>{offer.productName}</h3>
                    <p>
                      <strong>Offer:</strong> {offer.offer}
                    </p>
                    <p>
                      <strong>Reason:</strong> {offer.reason}
                    </p>
                    <p>
                      <strong>Expected impact:</strong> {offer.expectedImpact}
                    </p>
                    <p>
                      <strong>Sales velocity:</strong> {offer.salesVelocity ?? 0}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === "segments" && !tabLoading && customerSegments && (
        <div className="content-section">
          <h2>Customer segmentation</h2>
          <div className="segments-overview">
            {Object.entries(customerSegments.bySegment || {}).map(
              ([key, val]) => (
                <div className="segment-stat" key={key}>
                  <h3>{key.replaceAll("_", " ")}</h3>
                  <p>{val}</p>
                </div>
              ),
            )}
          </div>
          {customerSegments.segments?.length > 0 && (
            <div className="segments-table">
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Segment</th>
                    <th>Score</th>
                    <th>LTV ₹</th>
                    <th>Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {customerSegments.segments.slice(0, 30).map((segment) => (
                    <tr key={segment._id}>
                      <td>{segment.email}</td>
                      <td>{segment.segment}</td>
                      <td>{segment.segmentScore}</td>
                      <td>{Math.round(segment.lifetimeValue || 0)}</td>
                      <td>{segment.purchaseCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      {activeTab === "segments" && !tabLoading && !customerSegments && (
        <div className="content-section">
          <p>{segmentsError || "No segment data."}</p>
          <button type="button" className="ai-refresh-btn" onClick={runAiRefresh}>
            Rebuild segments
          </button>
        </div>
      )}

      {activeTab === "inventory" && !tabLoading && (
        <div className="content-section">
          <h2>Inventory &amp; demand forecast</h2>
          {!inventoryForecasts ? (
            <p className="empty-note">No forecasts yet.</p>
          ) : (
            <>
              <div className="forecast-summary">
                <div className="risk-card high">
                  <h3>High stockout risk</h3>
                  <p>
                    {inventoryForecasts.riskSummary?.highStockoutRisk ?? 0} SKUs
                  </p>
                </div>
                <div className="risk-card warning">
                  <h3>High waste risk</h3>
                  <p>{inventoryForecasts.riskSummary?.highWasteRisk ?? 0} SKUs</p>
                </div>
              </div>
              {inventoryForecasts.forecasts?.length > 0 ? (
                <div className="forecasts-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Product</th>
                        <th>Stock</th>
                        <th>Stockout</th>
                        <th>Waste</th>
                        <th>Reorder</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryForecasts.forecasts.map((forecast) => (
                        <tr
                          key={forecast._id || forecast.productId}
                          className="clickable-row"
                          onClick={() => loadProductInsight(forecast.productId)}
                        >
                          <td>{forecast.productId}</td>
                          <td>{forecast.productName}</td>
                          <td>{forecast.currentStock}</td>
                          <td>
                            <span className={`risk-badge ${forecast.stockoutRisk}`}>
                              {forecast.stockoutRisk}
                            </span>
                          </td>
                          <td>
                            <span className={`risk-badge ${forecast.wasteRisk}`}>
                              {forecast.wasteRisk}
                            </span>
                          </td>
                          <td>
                            {forecast.recommendedOrder?.quantity ?? 0} (
                            {forecast.recommendedOrder?.urgency || "monitor"})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="empty-note">Run Rebuild AI to generate forecasts.</p>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === "campaigns" && !tabLoading && (
        <div className="content-section">
          <h2>Marketing automation (SMS / email)</h2>
          {campaignMsg && <p className="ai-status-msg block">{campaignMsg}</p>}
          <div className="campaigns-list">
            {campaigns.length > 0 ? (
              campaigns.map((campaign) => (
                <div key={campaign._id} className="campaign-card">
                  <h3>{campaign.campaignName}</h3>
                  <p>
                    <strong>Type:</strong> {campaign.campaignType}
                  </p>
                  <p>
                    <strong>Status:</strong>{" "}
                    <span className={`status-badge ${campaign.status}`}>
                      {campaign.status}
                    </span>
                  </p>
                  <p>
                    <strong>Segments:</strong>{" "}
                    {(campaign.targetSegments || []).join(", ") || "—"}
                  </p>
                  <p>
                    <strong>Sent:</strong>{" "}
                    {campaign.targetAudience?.sentCount ?? 0} /{" "}
                    {campaign.targetAudience?.totalUsers ?? "—"}
                  </p>
                  <p style={{ fontSize: 13 }}>{campaign.message?.body}</p>
                  <button
                    type="button"
                    className="ai-refresh-btn"
                    disabled={broadcastingId === campaign.campaignId}
                    onClick={() => broadcastCampaign(campaign.campaignId)}
                  >
                    {broadcastingId === campaign.campaignId
                      ? "Sending…"
                      : "Send to target segments"}
                  </button>
                </div>
              ))
            ) : (
              <p className="empty-note">
                No campaigns — click Rebuild AI to seed defaults.
              </p>
            )}
          </div>
        </div>
      )}

      {selectedProductInsight && (
        <div
          className="ai-modal-backdrop"
          onClick={() => setSelectedProductInsight(null)}
        >
          <div className="ai-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ai-modal-close"
              onClick={() => setSelectedProductInsight(null)}
            >
              ×
            </button>
            <h2>{selectedProductInsight.product?.name || "Product insight"}</h2>
            {selectedProductInsight.analytics && (
              <p>
                Views {selectedProductInsight.analytics.viewCount} · Clicks{" "}
                {selectedProductInsight.analytics.clickCount} · Purchases{" "}
                {selectedProductInsight.analytics.purchaseCount}
              </p>
            )}
            <p>
              <strong>Placement:</strong> {selectedProductInsight.placement}
            </p>
            <p>
              <strong>Campaign idea:</strong> {selectedProductInsight.campaignIdea}
            </p>
            <ul>
              {(selectedProductInsight.suggestions || []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {selectedPageDetail && (
        <div
          className="ai-modal-backdrop"
          onClick={() => setSelectedPageDetail(null)}
        >
          <div className="ai-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ai-modal-close"
              onClick={() => setSelectedPageDetail(null)}
            >
              ×
            </button>
            <h2>{formatPageLabel(selectedPageDetail.pageUrl)}</h2>
            <p>
              <strong>Path:</strong> {selectedPageDetail.pageUrl}
            </p>
            <p>
              <strong>Engagement score:</strong> {selectedPageDetail.engagement}
            </p>
            <p>Clicks: {selectedPageDetail.clicks}</p>
            <p>Views: {selectedPageDetail.views}</p>
            <p>Hovers: {selectedPageDetail.hovers}</p>
            <p>Scroll events: {selectedPageDetail.scrolls}</p>
            <p className="section-hint">
              Offer zone tip: place hero banners and limited-time deals on pages
              with high scroll + click ratios.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAnalytics;
