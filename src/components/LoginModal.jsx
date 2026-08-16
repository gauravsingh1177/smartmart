import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";

const closeLabel = "\u00d7";

export default function LoginModal({ isOpen, onClose, setPage }) {
  const {
    user,
    login,
    register,
    logout,
    updateProfile,
    loading,
    error: authError,
  } = useAuth();
  const {
    savedAddresses,
    selectedAddressId,
    setSelectedAddressId,
    wishlist,
    savedForLater,
    moveSavedToCart,
    removeSavedItem,
    setCartOpen,
    showToast,
  } = useCart();
  const { products } = useProducts();
  const [mode, setMode] = useState("login");
  const [activeSection, setActiveSection] = useState("Profile");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [feedback, setFeedback] = useState(null);
  const [profileDraft, setProfileDraft] = useState({ name: "", email: "" });

  useEffect(() => {
    setProfileDraft({
      name: user?.name || "",
      email: user?.email || "",
    });
    setActiveSection("Profile");
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (mode === "login") {
      const result = await login({
        email: form.email,
        password: form.password,
      });
      if (result.success) {
        setForm({ name: "", email: "", password: "", confirmPassword: "" });
        setTimeout(onClose, 350);
      } else {
        setFeedback(result.error);
      }
      return;
    }

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setFeedback("All fields are required to sign up.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFeedback("Password and confirm password must match.");
      return;
    }

    const result = await register({
      name: form.name,
      email: form.email,
      password: form.password,
    });

    if (result.success) {
      setForm({ name: "", email: "", password: "", confirmPassword: "" });
      setTimeout(onClose, 350);
    } else {
      setFeedback(result.error);
    }
  };

  const goto = (targetPage) => {
    if (setPage) setPage(targetPage);
    onClose();
  };

  const wishlistItems = products.filter((product) => wishlist.has(product.id));
  const savedItems = Object.keys(savedForLater)
    .map((id) => ({
      product: products.find((item) => item.id === Number(id)),
      quantity: savedForLater[id],
    }))
    .filter((item) => item.product);

  const handleProfileSave = async () => {
    const result = await updateProfile(profileDraft);
    if (result.success) {
      setFeedback("Profile updated successfully.");
      showToast("Profile updated", "success");
    } else {
      setFeedback(result.error);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "grid",
        placeItems: "center",
        zIndex: 220,
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 28,
          padding: user ? 16 : 32,
          maxWidth: user ? 1280 : 500,
          width: "100%",
          maxHeight: "90vh",
          overflow: "auto",
          boxShadow: "0 26px 54px rgba(0,0,0,0.18)",
          fontFamily: "'Manrope','Segoe UI',sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {user ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "320px 1fr",
              minHeight: 560,
              border: "1px solid #eef2f7",
              borderRadius: 24,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                background: "#fff",
                padding: 28,
                borderRight: "1px solid #eef2f7",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  marginBottom: 26,
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    background: "linear-gradient(135deg,#f1d7ff,#8b30ff)",
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  {(user.name || "S").slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#172033",
                      marginBottom: 4,
                    }}
                  >
                    {user.name}
                  </div>
                  <div style={{ fontSize: 14, color: "#667085" }}>
                    {user.email}
                  </div>
                </div>
              </div>

              <div
                style={{
                  border: "1px solid #eceff5",
                  borderRadius: 18,
                  padding: 18,
                  background: "#fafbfe",
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#172033",
                    marginBottom: 14,
                  }}
                >
                  SmartMart Wallet
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, color: "#667085" }}>
                      Available Balance
                    </div>
                    <div
                      style={{
                        marginTop: 4,
                        fontSize: 24,
                        fontWeight: 900,
                        color: "#111827",
                      }}
                    >
                      ₹0
                    </div>
                  </div>
                  <button
                    type="button"
                    style={{
                      border: "none",
                      borderRadius: 12,
                      background: "#111827",
                      color: "#fff",
                      padding: "12px 16px",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    Add Balance
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {[
                  "Orders",
                  "Customer Support",
                  "Manage Referrals",
                  "Addresses",
                  "Profile",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setActiveSection(item)}
                    style={{
                      border: "none",
                      borderRadius: 14,
                      padding: "12px 14px",
                      background:
                        item === activeSection ? "#eef2f8" : "transparent",
                      color: "#172033",
                      fontWeight: 700,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: "auto", paddingTop: 28 }}>
                <button
                  onClick={() => {
                    logout();
                    if (setPage) setPage("home");
                    onClose();
                  }}
                  style={{
                    width: "100%",
                    borderRadius: 14,
                    border: "1px solid #ffc7da",
                    background: "#fff",
                    color: "#ff2d73",
                    fontWeight: 800,
                    padding: "13px 16px",
                    cursor: "pointer",
                    fontSize: 15,
                  }}
                >
                  Log Out
                </button>
              </div>
            </div>

            <div style={{ padding: 28, position: "relative" }}>
              <button
                onClick={onClose}
                style={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  background: "none",
                  border: "none",
                  fontSize: 28,
                  lineHeight: 1,
                  cursor: "pointer",
                  color: "#667085",
                }}
              >
                {closeLabel}
              </button>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#172033",
                  marginBottom: 24,
                }}
              >
                ‹ {activeSection}
              </div>
              <div style={{ maxWidth: 760 }}>
                {feedback && (
                  <div
                    style={{
                      marginBottom: 16,
                      padding: 14,
                      borderRadius: 12,
                      background: "#eefaf2",
                      color: "#11643a",
                      fontWeight: 700,
                    }}
                  >
                    {feedback}
                  </div>
                )}

                {activeSection === "Profile" && (
                  <>
                    <label style={{ display: "block", marginBottom: 18 }}>
                      <div
                        style={{
                          marginBottom: 8,
                          fontWeight: 700,
                          color: "#667085",
                          fontSize: 13,
                        }}
                      >
                        Name
                      </div>
                      <input
                        value={profileDraft.name}
                        onChange={(e) =>
                          setProfileDraft((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        style={{
                          width: "100%",
                          borderRadius: 14,
                          border: "1px solid #dde3ee",
                          background: "#fff",
                          padding: "16px 18px",
                          fontSize: 16,
                          outline: "none",
                        }}
                      />
                    </label>
                    <label style={{ display: "block", marginBottom: 10 }}>
                      <div
                        style={{
                          marginBottom: 8,
                          fontWeight: 700,
                          color: "#667085",
                          fontSize: 13,
                        }}
                      >
                        Email Address
                      </div>
                      <input
                        value={profileDraft.email}
                        onChange={(e) =>
                          setProfileDraft((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        style={{
                          width: "100%",
                          borderRadius: 14,
                          border: "1px solid #dde3ee",
                          background: "#fff",
                          padding: "16px 18px",
                          fontSize: 16,
                          outline: "none",
                        }}
                      />
                    </label>
                    <div
                      style={{
                        color: "#667085",
                        fontSize: 14,
                        marginBottom: 24,
                      }}
                    >
                      We promise not to spam you
                    </div>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={handleProfileSave}
                        style={{
                          border: "none",
                          borderRadius: 14,
                          background: "#111827",
                          color: "#fff",
                          padding: "14px 22px",
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        Save Profile
                      </button>
                      <button
                        onClick={() => goto("orders")}
                        style={{
                          borderRadius: 14,
                          border: "1px solid #e5e8f0",
                          background: "#f8f9fc",
                          color: "#1f2330",
                          fontWeight: 800,
                          padding: "12px 16px",
                          cursor: "pointer",
                          fontSize: 14,
                        }}
                      >
                        My Orders
                      </button>
                      {user.role === "admin" && (
                        <button
                          onClick={() => goto("admin")}
                          style={{
                            borderRadius: 14,
                            border: "1px solid #d9d0ff",
                            background: "#f4f1ff",
                            color: "#5d3fd3",
                            fontWeight: 800,
                            padding: "12px 16px",
                            cursor: "pointer",
                            fontSize: 14,
                          }}
                        >
                          Admin Panel
                        </button>
                      )}
                    </div>
                  </>
                )}

                {activeSection === "Orders" && (
                  <div style={{ display: "grid", gap: 14 }}>
                    <div
                      style={{
                        border: "1px solid #eef2f7",
                        borderRadius: 16,
                        padding: 18,
                        background: "#fafbfe",
                      }}
                    >
                      <div style={{ fontWeight: 800, marginBottom: 8 }}>
                        Order history
                      </div>
                      <div style={{ color: "#667085", marginBottom: 14 }}>
                        Track placed orders, reorder favourites, and review delivery details.
                      </div>
                      <button
                        type="button"
                        onClick={() => goto("orders")}
                        style={{
                          border: "none",
                          borderRadius: 12,
                          background: "#ff2d73",
                          color: "#fff",
                          padding: "12px 16px",
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        Open Orders Page
                      </button>
                    </div>
                    <div
                      style={{
                        border: "1px solid #eef2f7",
                        borderRadius: 16,
                        padding: 18,
                        background: "#fff",
                      }}
                    >
                      <div style={{ fontWeight: 800, marginBottom: 10 }}>
                        Wishlist
                      </div>
                      {wishlistItems.length ? (
                        <div style={{ display: "grid", gap: 10 }}>
                          {wishlistItems.slice(0, 4).map((item) => (
                            <div key={item.id} style={{ color: "#475467" }}>
                              {item.name} · ₹{item.price}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ color: "#667085" }}>
                          Save products with the heart icon and they will show up here.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeSection === "Customer Support" && (
                  <div style={{ display: "grid", gap: 14 }}>
                    {[
                      ["Help line", "+91 1800-120-2026"],
                      ["Support email", "care@smartmart.local"],
                      ["Response window", "7 AM - 11 PM"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        style={{
                          border: "1px solid #eef2f7",
                          borderRadius: 16,
                          padding: 18,
                          background: "#fff",
                        }}
                      >
                        <div style={{ fontSize: 13, color: "#667085", marginBottom: 6 }}>
                          {label}
                        </div>
                        <div style={{ fontWeight: 800 }}>{value}</div>
                      </div>
                    ))}
                    <div
                      style={{
                        border: "1px solid #eef2f7",
                        borderRadius: 16,
                        padding: 18,
                        background: "#fafbfe",
                      }}
                    >
                      <div style={{ fontWeight: 800, marginBottom: 8 }}>
                        Common help
                      </div>
                      <div style={{ color: "#667085", lineHeight: 1.7 }}>
                        Order delay, damaged item, refund status, address changes, and payment issues are all handled here.
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === "Manage Referrals" && (
                  <div
                    style={{
                      border: "1px solid #eef2f7",
                      borderRadius: 16,
                      padding: 20,
                      background: "#fff",
                    }}
                  >
                    <div style={{ fontWeight: 800, marginBottom: 8 }}>
                      Referral code
                    </div>
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        letterSpacing: 1,
                        marginBottom: 12,
                      }}
                    >
                      SMART-{(user.name || "USER").slice(0, 4).toUpperCase()}
                    </div>
                    <div style={{ color: "#667085", lineHeight: 1.7 }}>
                      Share your code with friends. When they place their first order, you can reward them with a manual coupon or wallet bonus.
                    </div>
                  </div>
                )}

                {activeSection === "Addresses" && (
                  <div style={{ display: "grid", gap: 12 }}>
                    {savedAddresses.length ? (
                      savedAddresses.map((address) => (
                        <button
                          key={address.id}
                          type="button"
                          onClick={() => setSelectedAddressId(address.id)}
                          style={{
                            border:
                              address.id === selectedAddressId
                                ? "1px solid #ff2d73"
                                : "1px solid #eef2f7",
                            borderRadius: 16,
                            padding: 16,
                            background: "#fff",
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ fontWeight: 800 }}>{address.tag}</div>
                          <div style={{ color: "#667085", marginTop: 6 }}>
                            {address.line1}, {address.city} {address.pincode}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div
                        style={{
                          border: "1px solid #eef2f7",
                          borderRadius: 16,
                          padding: 18,
                          background: "#fafbfe",
                          color: "#667085",
                        }}
                      >
                        No saved addresses yet. Add one during checkout and it will appear here.
                      </div>
                    )}
                    {savedItems.length > 0 && (
                      <div
                        style={{
                          border: "1px solid #eef2f7",
                          borderRadius: 16,
                          padding: 18,
                          background: "#fff",
                        }}
                      >
                        <div style={{ fontWeight: 800, marginBottom: 12 }}>
                          Saved for later
                        </div>
                        <div style={{ display: "grid", gap: 10 }}>
                          {savedItems.slice(0, 4).map(({ product, quantity }) => (
                            <div
                              key={product.id}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 12,
                                alignItems: "center",
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: 700 }}>{product.name}</div>
                                <div style={{ color: "#667085", fontSize: 13 }}>
                                  Qty {quantity}
                                </div>
                              </div>
                              <div style={{ display: "flex", gap: 8 }}>
                                <button
                                  type="button"
                                  onClick={() => moveSavedToCart(product.id)}
                                  style={{
                                    border: "1px solid #ffd0df",
                                    background: "#fff5f9",
                                    color: "#ff2d73",
                                    borderRadius: 10,
                                    padding: "8px 10px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                  }}
                                >
                                  Move to cart
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeSavedItem(product.id)}
                                  style={{
                                    border: "1px solid #e5e7eb",
                                    background: "#fff",
                                    color: "#667085",
                                    borderRadius: 10,
                                    padding: "8px 10px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            setCartOpen(true);
                          }}
                          style={{
                            marginTop: 14,
                            border: "none",
                            borderRadius: 12,
                            background: "#111827",
                            color: "#fff",
                            padding: "12px 16px",
                            fontWeight: 800,
                            cursor: "pointer",
                          }}
                        >
                          Open cart
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 900, color: "#172033" }}>
                Account
              </div>
              <button
                onClick={onClose}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 28,
                  lineHeight: 1,
                  cursor: "pointer",
                  color: "#667085",
                }}
              >
                {closeLabel}
              </button>
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
              <button
                onClick={() => setMode("login")}
                style={{
                  flex: 1,
                  borderRadius: 12,
                  border: mode === "login" ? "none" : "1px solid #e5e8f0",
                  background: mode === "login" ? "#7c2ae8" : "#f8f9fc",
                  color: mode === "login" ? "#fff" : "#24283a",
                  fontWeight: 800,
                  padding: "12px 16px",
                  cursor: "pointer",
                  fontSize: 15,
                }}
              >
                Login
              </button>
              <button
                onClick={() => setMode("signup")}
                style={{
                  flex: 1,
                  borderRadius: 12,
                  border: mode === "signup" ? "none" : "1px solid #e5e8f0",
                  background: mode === "signup" ? "#7c2ae8" : "#f8f9fc",
                  color: mode === "signup" ? "#fff" : "#24283a",
                  fontWeight: 800,
                  padding: "12px 16px",
                  cursor: "pointer",
                  fontSize: 15,
                }}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === "signup" && (
                <label style={{ display: "block", marginBottom: 14 }}>
                  <div
                    style={{
                      marginBottom: 8,
                      fontWeight: 700,
                      color: "#1f2330",
                      fontSize: 13,
                    }}
                  >
                    Full name
                  </div>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    style={{
                      width: "100%",
                      borderRadius: 12,
                      border: "1px solid #e5e8f0",
                      background: "#f8f9fc",
                      padding: "12px 14px",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                </label>
              )}

              <label style={{ display: "block", marginBottom: 14 }}>
                <div
                  style={{
                    marginBottom: 8,
                    fontWeight: 700,
                    color: "#1f2330",
                    fontSize: 13,
                  }}
                >
                  Email
                </div>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  style={{
                    width: "100%",
                    borderRadius: 12,
                    border: "1px solid #e5e8f0",
                    background: "#f8f9fc",
                    padding: "12px 14px",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              </label>

              <label style={{ display: "block", marginBottom: 18 }}>
                <div
                  style={{
                    marginBottom: 8,
                    fontWeight: 700,
                    color: "#1f2330",
                    fontSize: 13,
                  }}
                >
                  Password
                </div>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter a secure password"
                  style={{
                    width: "100%",
                    borderRadius: 12,
                    border: "1px solid #e5e8f0",
                    background: "#f8f9fc",
                    padding: "12px 14px",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              </label>
              {mode === "signup" && (
                <label style={{ display: "block", marginBottom: 18 }}>
                  <div
                    style={{
                      marginBottom: 8,
                      fontWeight: 700,
                      color: "#1f2330",
                      fontSize: 13,
                    }}
                  >
                    Confirm Password
                  </div>
                  <input
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    style={{
                      width: "100%",
                      borderRadius: 12,
                      border: "1px solid #e5e8f0",
                      background: "#f8f9fc",
                      padding: "12px 14px",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                </label>
              )}

              {(feedback || authError) && (
                <div
                  style={{
                    marginBottom: 18,
                    color: "#d53362",
                    fontWeight: 600,
                    fontSize: 13,
                    lineHeight: 1.5,
                  }}
                >
                  {feedback || authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  borderRadius: 12,
                  border: "none",
                  background: "#7c2ae8",
                  color: "#fff",
                  fontWeight: 800,
                  padding: "14px 16px",
                  cursor: "pointer",
                  fontSize: 15,
                  opacity: loading ? 0.85 : 1,
                }}
              >
                {loading
                  ? "Working..."
                  : mode === "login"
                    ? "Login to SmartMart"
                    : "Create account"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
