import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function OrdersPage({ setPage }) {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || !token) {
      setOrders([]);
      setLoading(false);
      return;
    }
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/orders/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Could not load orders");
        setOrders(await res.json());
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, token]);

  if (!user) {
    return (
      <div style={{ maxWidth: 720, margin: "48px auto", padding: 24, textAlign: "center" }}>
        <h2>Your orders</h2>
        <p>Please log in to see order history.</p>
        <button type="button" onClick={() => setPage("home")} style={{ marginTop: 16 }}>
          Back to home
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "32px auto", padding: "0 20px 48px" }}>
      <h1 style={{ fontWeight: 800, marginBottom: 8 }}>My orders</h1>
      <p style={{ color: "#667085", marginBottom: 24 }}>
        Completed purchases are saved to your account for returns and AI personalization.
      </p>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "#c00" }}>{error}</p>}
      {!loading && !orders.length && <p>No orders yet. Add items to your cart and check out.</p>}
      <div style={{ display: "grid", gap: 16 }}>
        {orders.map((o) => (
          <div
            key={o._id}
            style={{
              border: "1px solid #e8ecf4",
              borderRadius: 16,
              padding: 18,
              background: "#fff",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <span style={{ fontWeight: 800 }}>Order #{String(o._id).slice(-8).toUpperCase()}</span>
              <span style={{ color: "#1f9b46", fontWeight: 800 }}>₹{o.totalAmount}</span>
            </div>
            <div style={{ fontSize: 12, color: "#667085", marginTop: 6 }}>
              {new Date(o.createdAt).toLocaleString()} · {o.paymentMethod || "cod"} · Delivery ₹
              {o.deliveryFee ?? 0}
            </div>
            {o.shippingAddress?.line1 && (
              <div style={{ fontSize: 13, marginTop: 10 }}>
                Ship to: {o.shippingAddress.line1}, {o.shippingAddress.city} {o.shippingAddress.pincode}
              </div>
            )}
            <ul style={{ marginTop: 12, paddingLeft: 18, fontSize: 14 }}>
              {(o.products || []).map((line, i) => (
                <li key={i}>
                  {line.productName} × {line.quantity} — ₹{(line.price || 0) * (line.quantity || 1)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPage("home")}
        style={{
          marginTop: 28,
          border: "1px solid #e8ecf4",
          background: "#fff",
          padding: "10px 20px",
          borderRadius: 12,
          cursor: "pointer",
          fontWeight: 700,
        }}
      >
        Continue shopping
      </button>
    </div>
  );
}
