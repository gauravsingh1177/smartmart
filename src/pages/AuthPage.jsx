import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ setPage }) {
  const { user, login, register, logout, loading, error } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [feedback, setFeedback] = useState(null);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    if (mode === "login") {
      const result = await login({ email: form.email, password: form.password });
      if (result.success) {
        setPage("home");
      } else {
        setFeedback(result.error);
      }
      return;
    }

    if (!form.name || !form.email || !form.password) {
      setFeedback("All fields are required to sign up.");
      return;
    }

    const result = await register({
      name: form.name,
      email: form.email,
      password: form.password,
    });

    if (result.success) {
      setPage("home");
    } else {
      setFeedback(result.error);
    }
  };

  if (user) {
    return (
      <div
        style={{
          minHeight: "calc(100vh - 88px)",
          display: "grid",
          placeItems: "center",
          padding: "40px 20px",
          fontFamily: "'Manrope', 'Segoe UI', sans-serif",
          background: "#f6f7fb",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            background: "#fff",
            borderRadius: 28,
            border: "1px solid #edf0f5",
            padding: 32,
            boxShadow: "0 26px 48px rgba(17,24,39,0.08)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>Welcome back, {user.name.split(" ")[0]}!</div>
          <div style={{ color: "#667085", fontSize: 15, marginBottom: 24 }}>
            Your account is already active. Continue shopping or log out if you want to switch accounts.
          </div>
          <button
            onClick={() => setPage("home")}
            style={{
              borderRadius: 16,
              border: "none",
              background: "#7c2ae8",
              color: "#fff",
              fontWeight: 800,
              padding: "14px 24px",
              cursor: "pointer",
              marginRight: 12,
            }}
          >
            Continue Shopping
          </button>
          <button
            onClick={() => {
              logout();
              setPage("home");
            }}
            style={{
              borderRadius: 16,
              border: "1px solid #e5e8f0",
              background: "#fff",
              color: "#24283a",
              fontWeight: 700,
              padding: "14px 24px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "calc(100vh - 88px)",
        display: "grid",
        placeItems: "center",
        padding: "40px 20px",
        background: "#f6f7fb",
        fontFamily: "'Manrope', 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          background: "#fff",
          borderRadius: 28,
          border: "1px solid #edf0f5",
          padding: 32,
          boxShadow: "0 26px 48px rgba(17,24,39,0.08)",
        }}
      >
        <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <button
            onClick={() => setMode("login")}
            style={{
              borderRadius: 999,
              border: mode === "login" ? "none" : "1px solid #e5e8f0",
              background: mode === "login" ? "#7c2ae8" : "#f8f9fc",
              color: mode === "login" ? "#fff" : "#24283a",
              fontWeight: 800,
              padding: "12px 20px",
              cursor: "pointer",
            }}
          >
            Login
          </button>
          <button
            onClick={() => setMode("signup")}
            style={{
              borderRadius: 999,
              border: mode === "signup" ? "none" : "1px solid #e5e8f0",
              background: mode === "signup" ? "#7c2ae8" : "#f8f9fc",
              color: mode === "signup" ? "#fff" : "#24283a",
              fontWeight: 800,
              padding: "12px 20px",
              cursor: "pointer",
            }}
          >
            Sign up
          </button>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 28, fontWeight: 900, marginBottom: 8, color: "#172033" }}>
            {mode === "login" ? "Login to SmartMart" : "Create your SmartMart account"}
          </div>
          <div style={{ color: "#667085", fontSize: 15, lineHeight: 1.7 }}>
            {mode === "login"
              ? "Enter your email and password to access saved carts, quick checkout, and order history."
              : "Sign up to start saving time, track orders, and get faster checkout."}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <label style={{ display: "block", marginBottom: 14 }}>
              <div style={{ marginBottom: 8, fontWeight: 700, color: "#1f2330" }}>Full name</div>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                style={{
                  width: "100%",
                  borderRadius: 16,
                  border: "1px solid #e5e8f0",
                  background: "#f8f9fc",
                  padding: "14px 16px",
                  fontSize: 15,
                  outline: "none",
                }}
              />
            </label>
          )}

          <label style={{ display: "block", marginBottom: 14 }}>
            <div style={{ marginBottom: 8, fontWeight: 700, color: "#1f2330" }}>Email</div>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              style={{
                width: "100%",
                borderRadius: 16,
                border: "1px solid #e5e8f0",
                background: "#f8f9fc",
                padding: "14px 16px",
                fontSize: 15,
                outline: "none",
              }}
            />
          </label>

          <label style={{ display: "block", marginBottom: 18 }}>
            <div style={{ marginBottom: 8, fontWeight: 700, color: "#1f2330" }}>Password</div>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter a secure password"
              style={{
                width: "100%",
                borderRadius: 16,
                border: "1px solid #e5e8f0",
                background: "#f8f9fc",
                padding: "14px 16px",
                fontSize: 15,
                outline: "none",
              }}
            />
          </label>

          {(feedback || error) && (
            <div
              style={{
                marginBottom: 18,
                color: "#d53362",
                fontWeight: 700,
                lineHeight: 1.5,
              }}
            >
              {feedback || error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              borderRadius: 16,
              border: "none",
              background: "#7c2ae8",
              color: "#fff",
              fontWeight: 800,
              padding: "16px 18px",
              cursor: "pointer",
              fontSize: 15,
              opacity: loading ? 0.85 : 1,
            }}
          >
            {loading ? "Working..." : mode === "login" ? "Continue to login" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
