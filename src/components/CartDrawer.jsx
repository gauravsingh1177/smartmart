import { useMemo, useState } from "react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { useAuth } from "../context/AuthContext";

const defaultAddressDraft = {
  tag: "Other",
  line1: "",
  city: "",
  pincode: "",
  landmark: "",
  receiverName: "",
  receiverNumber: "",
};

export default function CartDrawer({ setPage }) {
  const {
    cart,
    clearCart,
    addToCart,
    removeFromCart,
    cartOpen,
    setCartOpen,
    showToast,
    savedForLater,
    saveForLater,
    moveSavedToCart,
    removeSavedItem,
    savedAddresses,
    setSavedAddresses,
    selectedAddressId,
    setSelectedAddressId,
  } = useCart();
  const { products } = useProducts();
  const { user, token } = useAuth();

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressStep, setAddressStep] = useState("list");
  const [addressDraft, setAddressDraft] = useState(defaultAddressDraft);
  const [payMethod, setPayMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);

  const cartKeys = Object.keys(cart);
  const savedKeys = Object.keys(savedForLater);
  const subtotal = cartKeys.reduce(
    (sum, id) =>
      sum +
      (products.find((product) => product.id === +id)?.price || 0) * cart[id],
    0,
  );
  const delivery = subtotal >= 199 ? 0 : 39;
  const total = subtotal + delivery;

  const selectedAddress = useMemo(
    () => savedAddresses.find((addr) => addr.id === selectedAddressId) || null,
    [savedAddresses, selectedAddressId],
  );

  const cartSuggestions = useMemo(
    () => products.filter((p) => !cart[p.id]).slice(0, 3),
    [products, cart],
  );

  const openAddressFlow = () => {
    setAddressStep("list");
    setAddressModalOpen(true);
  };

  const saveAddress = () => {
    if (
      !addressDraft.line1.trim() ||
      !addressDraft.city.trim() ||
      !addressDraft.pincode.trim()
    ) {
      showToast("Please fill complete address details", "error");
      return;
    }

    const nextAddress = {
      id: `addr-${Date.now()}`,
      ...addressDraft,
      line1: addressDraft.line1.trim(),
      city: addressDraft.city.trim(),
      pincode: addressDraft.pincode.trim(),
      receiverName: addressDraft.receiverName || user?.name || "Customer",
      receiverNumber: addressDraft.receiverNumber || "",
    };

    setSavedAddresses((prev) => [nextAddress, ...prev]);
    setSelectedAddressId(nextAddress.id);
    setAddressDraft(defaultAddressDraft);
    setAddressModalOpen(false);
    showToast("Address added successfully", "success");
  };

  const checkout = async () => {
    if (!user) {
      window.dispatchEvent(new CustomEvent("smartmart:auth-required"));
      showToast("Please login to place your order", "error");
      return;
    }

    if (!selectedAddress) {
      showToast("Please add/select a delivery address", "error");
      openAddressFlow();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shippingAddress: {
            line1: selectedAddress.line1,
            city: selectedAddress.city,
            pincode: selectedAddress.pincode,
          },
          paymentMethod: payMethod,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Checkout failed");

      clearCart();
      setCartOpen(false);
      showToast(`Order placed! Total Rs ${data.totalAmount}.`, "success");
      if (setPage) setPage("orders");
    } catch (e) {
      showToast(e.message || "Checkout failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        onClick={() => setCartOpen(false)}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(27,35,68,0.28)",
          backdropFilter: "blur(6px)",
          zIndex: 200,
          opacity: cartOpen ? 1 : 0,
          pointerEvents: cartOpen ? "all" : "none",
          transition: ".3s",
        }}
      />

      <div
        style={{
          position: "fixed",
          right: 0,
          top: 0,
          height: "100%",
          width: "min(420px,100%)",
          background: "#ffffff",
          borderLeft: "1px solid #e8ecf4",
          zIndex: 201,
          transform: cartOpen ? "translateX(0)" : "translateX(100%)",
          transition: ".35s cubic-bezier(.4,0,.2,1)",
          display: "flex",
          flexDirection: "column",
          fontFamily: "'Manrope','Segoe UI',sans-serif",
        }}
      >
        <div
          style={{
            padding: "16px 18px",
            borderBottom: "1px solid #eef1f6",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 900, color: "#111827" }}>
            Cart
          </div>
          <button
            onClick={() => setCartOpen(false)}
            style={{
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: 22,
              color: "#667085",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px" }}>
          {cartKeys.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "70px 20px",
                color: "#667085",
              }}
            >
              Your cart is empty
            </div>
          ) : (
            <>
              <div
                style={{
                  fontSize: 12,
                  color: "#16a34a",
                  fontWeight: 800,
                  marginBottom: 8,
                }}
              >
                Yay! You saved Rs {Math.max(0, cartKeys.length * 5)} on this
                order
              </div>

              {cartKeys.map((id) => {
                const product = products.find((item) => item.id === +id);
                if (!product) return null;
                return (
                  <div
                    key={id}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      borderBottom: "1px solid #f0f3f8",
                      padding: "10px 0",
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        overflow: "hidden",
                        background: "#f3f5fa",
                        border: "1px solid #e8ecf4",
                      }}
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        product.emoji
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#1f2330",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {product.name}
                      </div>
                      <div style={{ fontSize: 11, color: "#667085" }}>
                        {product.sub}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: "#111827",
                        }}
                      >
                        Rs {product.price * cart[id]}
                      </div>
                      <button
                        type="button"
                        onClick={() => saveForLater(product.id)}
                        style={{
                          marginTop: 6,
                          border: "none",
                          background: "transparent",
                          color: "#7c2ae8",
                          padding: 0,
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        Save for later
                      </button>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        border: "1px solid #ffd0df",
                        borderRadius: 10,
                        padding: "2px 6px",
                        background: "#fff5f9",
                      }}
                    >
                      <button
                        onClick={() => removeFromCart(product.id)}
                        style={{
                          border: "none",
                          background: "none",
                          color: "#ff2d73",
                          fontSize: 18,
                          cursor: "pointer",
                        }}
                      >
                        -
                      </button>
                      <span
                        style={{
                          minWidth: 20,
                          textAlign: "center",
                          fontWeight: 700,
                        }}
                      >
                        {cart[id]}
                      </span>
                      <button
                        onClick={() => addToCart(product.id)}
                        style={{
                          border: "none",
                          background: "none",
                          color: "#ff2d73",
                          fontSize: 18,
                          cursor: "pointer",
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}

              <div
                style={{
                  marginTop: 12,
                  border: "1px solid #e7edf5",
                  borderRadius: 12,
                  padding: 12,
                  background: "#fcfdff",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
                  Bill summary
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    color: "#667085",
                  }}
                >
                  <span>Item total</span>
                  <span>Rs {subtotal}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    color: "#667085",
                    marginTop: 4,
                  }}
                >
                  <span>Delivery fee</span>
                  <span>{delivery === 0 ? "FREE" : `Rs ${delivery}`}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 16,
                    fontWeight: 900,
                    marginTop: 10,
                    paddingTop: 8,
                    borderTop: "1px solid #edf1f7",
                  }}
                >
                  <span>To Pay</span>
                  <span>Rs {total}</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  border: "1px solid #e7edf5",
                  borderRadius: 12,
                  padding: 12,
                  background: "#fff",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>
                      Delivery address
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#667085", marginTop: 4 }}
                    >
                      {selectedAddress
                        ? `${selectedAddress.line1}, ${selectedAddress.city}`
                        : "Add your address to continue"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={openAddressFlow}
                    style={{
                      border: "1px solid #ffd0df",
                      background: "#fff",
                      color: "#ff2d73",
                      borderRadius: 10,
                      fontWeight: 800,
                      padding: "8px 10px",
                      cursor: "pointer",
                    }}
                  >
                    {selectedAddress ? "Change" : "Add"}
                  </button>
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  border: "1px solid #e7edf5",
                  borderRadius: 12,
                  padding: 12,
                  background: "#fff",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
                  Payment
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[
                    ["cod", "Cash on Delivery"],
                    ["card", "UPI/Card"],
                    ["wallet", "Wallet"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPayMethod(id)}
                      style={{
                        border:
                          payMethod === id
                            ? "1px solid #ff2d73"
                            : "1px solid #e5e7eb",
                        background: payMethod === id ? "#fff1f6" : "#fff",
                        color: payMethod === id ? "#be185d" : "#475467",
                        borderRadius: 999,
                        padding: "6px 10px",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {cartSuggestions.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div
                    style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}
                  >
                    You might also like
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3,minmax(0,1fr))",
                      gap: 8,
                    }}
                  >
                    {cartSuggestions.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          border: "1px solid #e7edf5",
                          borderRadius: 10,
                          padding: 6,
                        }}
                      >
                        <div
                          style={{
                            width: "100%",
                            height: 52,
                            borderRadius: 8,
                            overflow: "hidden",
                            background: "#f3f4f6",
                            marginBottom: 6,
                          }}
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            item.emoji
                          )}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            lineHeight: 1.2,
                            minHeight: 24,
                            color: "#344054",
                          }}
                        >
                          {item.name}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginTop: 4,
                          }}
                        >
                          <span style={{ fontSize: 12, fontWeight: 800 }}>
                            Rs {item.price}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(item.id)}
                            style={{
                              border: "1px solid #ff2d73",
                              color: "#ff2d73",
                              background: "#fff",
                              borderRadius: 8,
                              padding: "2px 6px",
                              fontSize: 11,
                              fontWeight: 800,
                              cursor: "pointer",
                            }}
                          >
                            ADD
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {savedKeys.length > 0 && (
                <div
                  style={{
                    marginTop: 14,
                    border: "1px solid #e7edf5",
                    borderRadius: 12,
                    padding: 12,
                    background: "#fff",
                  }}
                >
                  <div
                    style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}
                  >
                    Saved for later
                  </div>
                  <div style={{ display: "grid", gap: 10 }}>
                    {savedKeys.map((id) => {
                      const product = products.find((item) => item.id === +id);
                      if (!product) return null;
                      return (
                        <div
                          key={`saved-${id}`}
                          style={{
                            display: "flex",
                            gap: 10,
                            alignItems: "center",
                            borderBottom: "1px solid #f0f3f8",
                            paddingBottom: 10,
                          }}
                        >
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: 8,
                              overflow: "hidden",
                              background: "#f3f5fa",
                              border: "1px solid #e8ecf4",
                            }}
                          >
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              product.emoji
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: "#1f2330",
                              }}
                            >
                              {product.name}
                            </div>
                            <div style={{ fontSize: 11, color: "#667085" }}>
                              Qty {savedForLater[id]}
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
                                borderRadius: 8,
                                padding: "6px 10px",
                                fontSize: 11,
                                fontWeight: 800,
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
                                borderRadius: 8,
                                padding: "6px 10px",
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: "pointer",
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {cartKeys.length > 0 && (
          <div
            style={{
              padding: "12px 12px 80px",
              borderTop: "1px solid #eef1f6",
              background: "#fff",
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={checkout}
              disabled={submitting}
              style={{
                width: "100%",
                border: "none",
                borderRadius: 12,
                padding: "14px 16px",
                background: "#ff2d73",
                color: "#fff",
                fontWeight: 900,
                fontSize: 15,
                cursor: submitting ? "wait" : "pointer",
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {selectedAddress
                ? submitting
                  ? "Placing order..."
                  : `Place order - Rs ${total}`
                : "Add Address to proceed"}
            </button>
          </div>
        )}
      </div>

      {addressModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(16,24,40,0.52)",
            zIndex: 230,
            display: "grid",
            placeItems: "center",
            padding: 14,
          }}
          onClick={() => setAddressModalOpen(false)}
        >
          <div
            style={{
              width: "min(780px,100%)",
              maxHeight: "86vh",
              overflow: "auto",
              borderRadius: 20,
              background: "#f4f6fa",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#fff",
                borderBottom: "1px solid #e7ebf2",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 900 }}>
                {addressStep === "list"
                  ? "Select an Address"
                  : addressStep === "map"
                    ? "Location Information"
                    : "Add Address Details"}
              </div>
              <button
                onClick={() => setAddressModalOpen(false)}
                style={{
                  border: "none",
                  background: "none",
                  fontSize: 24,
                  color: "#98a2b3",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {addressStep === "list" && (
              <div style={{ padding: 18 }}>
                <button
                  type="button"
                  onClick={() => setAddressStep("map")}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    border: "1px solid #d8deea",
                    borderRadius: 14,
                    background: "#fff",
                    color: "#ff2d73",
                    fontSize: 18,
                    fontWeight: 800,
                    padding: "16px 18px",
                    cursor: "pointer",
                    marginBottom: 18,
                  }}
                >
                  + Add New Address
                </button>
                <div
                  style={{ fontSize: 18, fontWeight: 900, marginBottom: 10 }}
                >
                  Saved Addresses
                </div>
                <div style={{ display: "grid", gap: 10 }}>
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        setAddressModalOpen(false);
                      }}
                      style={{
                        textAlign: "left",
                        border:
                          selectedAddressId === addr.id
                            ? "1px solid #ff2d73"
                            : "1px solid #d8deea",
                        borderRadius: 12,
                        background: "#fff",
                        padding: "12px 14px",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 800 }}>{addr.tag}</div>
                      <div
                        style={{ fontSize: 13, color: "#667085", marginTop: 4 }}
                      >
                        {addr.line1}, {addr.city} {addr.pincode}
                      </div>
                    </button>
                  ))}
                  {savedAddresses.length === 0 && (
                    <div style={{ fontSize: 13, color: "#667085" }}>
                      No saved addresses yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {addressStep === "map" && (
              <div style={{ padding: 18 }}>
                <div
                  style={{
                    height: 340,
                    borderRadius: 16,
                    background: "linear-gradient(180deg,#e9edf5,#dfe5f0)",
                    border: "1px solid #d5ddea",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      transform: "translate(-50%,-50%)",
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      background: "#ff2d73",
                      boxShadow: "0 0 0 8px rgba(255,45,115,0.18)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "calc(50% - 68px)",
                      transform: "translateX(-50%)",
                      background: "#130925",
                      color: "#fff",
                      borderRadius: 14,
                      padding: "10px 14px",
                      fontWeight: 700,
                    }}
                  >
                    Order will be delivered here
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: 14,
                      right: 14,
                      bottom: 14,
                      borderRadius: 14,
                      background: "#fff",
                      padding: 14,
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 900 }}>
                      Select a delivery location
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddressStep("details")}
                      style={{
                        marginTop: 10,
                        width: "100%",
                        border: "none",
                        borderRadius: 10,
                        background: "#ff2d73",
                        color: "#fff",
                        fontWeight: 900,
                        padding: "12px 14px",
                        cursor: "pointer",
                      }}
                    >
                      Confirm & Continue
                    </button>
                  </div>
                </div>
              </div>
            )}

            {addressStep === "details" && (
              <div style={{ padding: 18 }}>
                <div style={{ display: "grid", gap: 10 }}>
                  <input
                    placeholder="Complete Address *"
                    value={addressDraft.line1}
                    onChange={(e) =>
                      setAddressDraft((prev) => ({
                        ...prev,
                        line1: e.target.value,
                      }))
                    }
                    style={{
                      border: "1px solid #d8deea",
                      borderRadius: 10,
                      background: "#fff",
                      padding: "12px 14px",
                    }}
                  />
                  <input
                    placeholder="City"
                    value={addressDraft.city}
                    onChange={(e) =>
                      setAddressDraft((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    style={{
                      border: "1px solid #d8deea",
                      borderRadius: 10,
                      background: "#fff",
                      padding: "12px 14px",
                    }}
                  />
                  <input
                    placeholder="PIN Code"
                    value={addressDraft.pincode}
                    onChange={(e) =>
                      setAddressDraft((prev) => ({
                        ...prev,
                        pincode: e.target.value,
                      }))
                    }
                    style={{
                      border: "1px solid #d8deea",
                      borderRadius: 10,
                      background: "#fff",
                      padding: "12px 14px",
                    }}
                  />
                  <input
                    placeholder="Landmark"
                    value={addressDraft.landmark}
                    onChange={(e) =>
                      setAddressDraft((prev) => ({
                        ...prev,
                        landmark: e.target.value,
                      }))
                    }
                    style={{
                      border: "1px solid #d8deea",
                      borderRadius: 10,
                      background: "#fff",
                      padding: "12px 14px",
                    }}
                  />
                  <input
                    placeholder="Receiver Name"
                    value={addressDraft.receiverName}
                    onChange={(e) =>
                      setAddressDraft((prev) => ({
                        ...prev,
                        receiverName: e.target.value,
                      }))
                    }
                    style={{
                      border: "1px solid #d8deea",
                      borderRadius: 10,
                      background: "#fff",
                      padding: "12px 14px",
                    }}
                  />
                  <input
                    placeholder="Receiver Number"
                    value={addressDraft.receiverNumber}
                    onChange={(e) =>
                      setAddressDraft((prev) => ({
                        ...prev,
                        receiverNumber: e.target.value,
                      }))
                    }
                    style={{
                      border: "1px solid #d8deea",
                      borderRadius: 10,
                      background: "#fff",
                      padding: "12px 14px",
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={saveAddress}
                  style={{
                    marginTop: 14,
                    width: "100%",
                    border: "none",
                    borderRadius: 12,
                    background: "#ff2d73",
                    color: "#fff",
                    padding: "12px 14px",
                    fontWeight: 900,
                    cursor: "pointer",
                  }}
                >
                  Save Address
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
