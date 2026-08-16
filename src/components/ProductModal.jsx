import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import ProductVisual from "./ProductVisual";
import ProductCard from "./ProductCard";

export default function ProductModal() {
  const {
    selectedProduct,
    closeProduct,
    cart,
    addToCart,
    removeFromCart,
    showToast,
    openProduct,
    recentlyViewed,
    saveForLater,
    wishlist,
    toggleWishlist,
  } = useCart();
  const { products } = useProducts();

  if (!selectedProduct) return null;

  const qty = cart[selectedProduct.id] || 0;
  const isWished = wishlist.has(selectedProduct.id);
  const relatedProducts = products
    .filter(
      (product) =>
        product.id !== selectedProduct.id &&
        (product.cat === selectedProduct.cat ||
          selectedProduct.tags?.some((tag) => product.tags?.includes(tag)))
    )
    .slice(0, 4);

  const recentItems = recentlyViewed
    .filter((id) => id !== selectedProduct.id)
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean)
    .slice(0, 4);

  const add = () => {
    const added = addToCart(selectedProduct.id);
    if (added && qty === 0) showToast(`${selectedProduct.name} added to cart`);
  };

  const remove = () => removeFromCart(selectedProduct.id);

  const details = [
    ["Delivery", "10 min"],
    ["Pack size", selectedProduct.sub],
    ["Brand", selectedProduct.brand],
    ["Savings", `₹${Math.max(0, (selectedProduct.mrp || selectedProduct.price) - selectedProduct.price)}`],
  ];

  return (
    <>
      <div
        className="product-modal-backdrop"
        onClick={closeProduct}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(21,26,40,0.42)",
          backdropFilter: "blur(8px)",
          zIndex: 310,
        }}
      />
      <div
        className="product-modal-overlay"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 311,
          overflowY: "auto",
          padding: "32px 20px",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          minHeight: "100vh",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div
          className="product-modal-card"
          style={{
            width: "100%",
            maxWidth: 1120,
            margin: "24px auto 24px",
            background: "#fff",
            borderRadius: 30,
            border: "1px solid #edf0f5",
            boxShadow: "0 40px 110px rgba(21,26,40,0.18)",
            overflow: "visible",
            display: "block",
            WebkitOverflowScrolling: "touch",
            transform: "translateY(0)",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
              minHeight: 0,
            }}
          >
            <div
              style={{
                background: `linear-gradient(180deg,${selectedProduct.tone || "#f6f7fb"},#ffffff)`,
                padding: "28px 24px",
                minHeight: 320,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <button
                onClick={closeProduct}
                style={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  zIndex: 10,
                  border: "1px solid #e8ecf4",
                  background: "#fff",
                  color: "#667085",
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  fontSize: 18,
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
              <button
                onClick={() => toggleWishlist(selectedProduct.id)}
                style={{
                  position: "absolute",
                  top: 18,
                  left: 18,
                  zIndex: 10,
                  border: isWished ? "1px solid #ffbfd4" : "1px solid #e8ecf4",
                  background: isWished ? "#fff0f4" : "#fff",
                  color: "#c2185b",
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  fontSize: 18,
                  cursor: "pointer",
                }}
              >
                {isWished ? "♥" : "♡"}
              </button>
              <div
                style={{
                  width: "100%",
                  maxWidth: 280,
                  minHeight: 260,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto",
                  borderRadius: 28,
                  overflow: "hidden",
                  padding: 20,
                  background: "#f8fafc",
                  boxShadow: "0 24px 60px rgba(21,26,40,0.12)",
                }}
              >
                {selectedProduct.image ? (
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <ProductVisual
                    product={selectedProduct}
                    scale={1}
                    size="responsive"
                  />
                )}
              </div>
            </div>

            <div style={{ padding: "34px 28px 30px" }}>
              <div
                style={{
                  display: "inline-flex",
                  padding: "7px 12px",
                  borderRadius: 999,
                  background: "#f8edff",
                  color: "#7c2ae8",
                  fontSize: 12,
                  fontWeight: 800,
                  marginBottom: 14,
                  textTransform: "capitalize",
                }}
              >
                {selectedProduct.tags?.join(" · ") || "Popular pick"}
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#7c879c", marginBottom: 8 }}>
                {selectedProduct.brand.toUpperCase()}
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(2rem,4vw,3rem)",
                  lineHeight: 1.04,
                  letterSpacing: "-0.05em",
                  color: "#172033",
                }}
              >
                {selectedProduct.name}
              </h2>
              <div style={{ marginTop: 12, fontSize: 16, color: "#667085" }}>
                {selectedProduct.sub} · {selectedProduct.rating} rating ·{" "}
                {selectedProduct.reviews.toLocaleString()} reviews
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 10,
                  margin: "22px 0 18px",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontSize: 34, fontWeight: 900, color: "#1f9b46" }}>
                  ₹{selectedProduct.price}
                </span>
                {selectedProduct.mrp > selectedProduct.price && (
                  <>
                    <span
                      style={{
                        fontSize: 18,
                        color: "#8b94a7",
                        textDecoration: "line-through",
                      }}
                    >
                      ₹{selectedProduct.mrp}
                    </span>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#ff2d73",
                        background: "#ffedf3",
                        padding: "6px 10px",
                        borderRadius: 999,
                      }}
                    >
                      {selectedProduct.disc}% OFF
                    </span>
                  </>
                )}
              </div>

              <p
                style={{
                  fontSize: 15,
                  lineHeight: 1.75,
                  color: "#5f687d",
                  margin: "0 0 20px",
                }}
              >
                {selectedProduct.description ||
                  "Freshly curated for quick delivery with reliable quality and repeat-order friendly pricing."}
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                {details.map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      border: "1px solid #edf0f5",
                      borderRadius: 16,
                      padding: "12px 12px 14px",
                      background: "#fafbfe",
                    }}
                  >
                    <div style={{ fontSize: 11, color: "#7b879b", fontWeight: 700, marginBottom: 6 }}>
                      {label}
                    </div>
                    <div style={{ fontSize: 15, color: "#172033", fontWeight: 800 }}>
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  flexWrap: "wrap",
                  marginBottom: 24,
                }}
              >
                {qty === 0 ? (
                  <button
                    onClick={add}
                    style={{
                      border: "none",
                      background: "#ff2d73",
                      color: "#fff",
                      borderRadius: 16,
                      padding: "16px 26px",
                      fontSize: 15,
                      fontWeight: 800,
                      cursor: "pointer",
                      boxShadow: "0 16px 30px rgba(255,45,115,0.2)",
                    }}
                  >
                    Add to cart
                  </button>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      background: "#ff2d73",
                      borderRadius: 16,
                      padding: "10px 12px",
                    }}
                  >
                    <button
                      onClick={remove}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#fff",
                        fontSize: 22,
                        cursor: "pointer",
                      }}
                    >
                      −
                    </button>
                    <span style={{ color: "#fff", fontWeight: 800, minWidth: 24, textAlign: "center" }}>
                      {qty}
                    </span>
                    <button
                      onClick={add}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#fff",
                        fontSize: 22,
                        cursor: "pointer",
                      }}
                    >
                      +
                    </button>
                  </div>
                )}

                <button
                  onClick={() => saveForLater(selectedProduct.id)}
                  style={{
                    border: "1px solid #e8ecf4",
                    background: "#fff",
                    color: "#172033",
                    borderRadius: 16,
                    padding: "15px 18px",
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Save for later
                </button>
              </div>

              <div
                style={{
                  borderTop: "1px solid #edf0f5",
                  paddingTop: 18,
                  display: "grid",
                  gap: 10,
                }}
              >
                {[
                  "Delivered in 10 minutes in select areas",
                  "Easy returns if quality concerns arise",
                  "Secure packaging and freshness checks before dispatch",
                ].map((point) => (
                  <div
                    key={point}
                    style={{ fontSize: 14, color: "#5f687d", display: "flex", gap: 10 }}
                  >
                    <span style={{ color: "#1f9b46", fontWeight: 900 }}>✓</span>
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #edf0f5",
              padding: "24px 28px 30px",
              display: "grid",
              gap: 26,
              background: "#fbfcfe",
            }}
          >
            {relatedProducts.length > 0 && (
              <section>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#172033", marginBottom: 14 }}>
                  Related products
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
                    gap: 16,
                  }}
                >
                  {relatedProducts.map((product) => (
                    <div key={product.id} onClick={() => openProduct(product)} style={{ cursor: "pointer" }}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {recentItems.length > 0 && (
              <section>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#172033", marginBottom: 14 }}>
                  Recently viewed
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
                    gap: 16,
                  }}
                >
                  {recentItems.map((product) => (
                    <div key={product.id} onClick={() => openProduct(product)} style={{ cursor: "pointer" }}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
