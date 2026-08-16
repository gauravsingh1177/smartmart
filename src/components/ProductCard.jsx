import { useState } from "react";
import { useCart } from "../context/CartContext";
import ProductVisual from "./ProductVisual";
export default function ProductCard({ product }) {
  const {
    cart,
    addToCart,
    removeFromCart,
    showToast,
    wishlist,
    toggleWishlist,
    openProduct,
  } = useCart();
  const qty = cart[product.id] || 0;
  const [hovered, setHovered] = useState(false);
  const isWished = wishlist.has(product.id);
  const add = () => {
    const added = addToCart(product.id);
    if (added && qty === 0)
      showToast(`${product.emoji} ${product.name} added!`);
  };
  const remove = () => removeFromCart(product.id);
  const handleClick = () => {
    openProduct(product);
  };
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-product-id={product.id}
      data-product-name={product.name}
      data-category={product.cat}
      style={{
        width: "100%",
        textAlign: "left",
        background: "#fff",
        border: "1px solid #e9edf3",
        borderRadius: 22,
        overflow: "hidden",
        cursor: "pointer",
        transition: "all .22s ease",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hovered
          ? "0 22px 40px rgba(27,35,68,0.12)"
          : "0 4px 16px rgba(28,36,70,0.05)",
        position: "relative",
        fontFamily: "'Manrope','Segoe UI',sans-serif",
        outline: "none",
        display: "block",
        touchAction: "manipulation",
      }}
    >
      {" "}
      {product.disc > 0 && (
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            zIndex: 2,
            background: "#1f9b46",
            color: "#fff",
            fontSize: 11,
            fontWeight: 800,
            padding: "6px 10px",
            borderRadius: 12,
          }}
        >
          {product.disc}% OFF
        </div>
      )}{" "}
      {product.tags?.includes("new") && (
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            zIndex: 2,
            background: "#f6ecff",
            border: "1px solid #d5b8ff",
            color: "#7c3aed",
            fontSize: 9,
            fontWeight: 700,
            padding: "4px 8px",
            borderRadius: 7,
          }}
        >
          {" "}
          NEW{" "}
        </div>
      )}{" "}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          zIndex: 2,
          background: isWished ? "#fff0f4" : "#fff",
          border: isWished ? "1px solid #ffbfd4" : "1px solid #edf0f6",
          borderRadius: 10,
          width: 34,
          height: 34,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontSize: 14,
          transition: ".15s",
        }}
      >
        {" "}
        {isWished ? "❤️" : "🤍"}{" "}
      </button>{" "}
      <div
        style={{
          width: "100%",
          minHeight: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(180deg,${product.tone || "#f6f7fb"},#ffffff)`,
          position: "relative",
          borderBottom: "1px solid #f2f4f8",
        }}
      >
        {" "}
        <div
          style={{
            transition: ".25s",
            transform: hovered ? "scale(1.06)" : "scale(1)",
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              style={{
                width: "100%",
                height: 180,
                objectFit: "cover",
              }}
            />
          ) : (
            <ProductVisual product={product} size="responsive" />
          )}
        </div>{" "}
      </div>{" "}
      <div style={{ padding: "14px 14px 16px" }}>
        {" "}
        <div
          style={{
            fontSize: 10,
            color: "#798196",
            fontWeight: 700,
            marginBottom: 3,
            textTransform: "uppercase",
            letterSpacing: ".5px",
          }}
        >
          {" "}
          {product.brand}{" "}
        </div>{" "}
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#1f2330",
            lineHeight: 1.45,
            minHeight: 38,
            marginBottom: 4,
          }}
        >
          {" "}
          {product.name}{" "}
        </div>{" "}
        <div style={{ fontSize: 11, color: "#697286", marginBottom: 10 }}>
          {product.sub || product.unit || "1 unit"}
        </div>{" "}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            marginBottom: 12,
          }}
        >
          {" "}
          <span
            style={{
              fontSize: 10,
              background: "#edf9ef",
              color: "#1f9b46",
              borderRadius: 999,
              padding: "3px 8px",
              fontWeight: 700,
            }}
          >
            {" "}
            ★ {product.rating}{" "}
          </span>{" "}
          {product.tags?.[0] && (
            <span
              style={{
                fontSize: 9,
                background: "#eef8ff",
                color: "#0f8db3",
                borderRadius: 8,
                padding: "3px 8px",
                fontWeight: 700,
                marginLeft: "auto",
                textTransform: "capitalize",
              }}
            >
              {" "}
              {product.tags[0]}{" "}
            </span>
          )}{" "}
        </div>{" "}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          {" "}
          <div>
            {" "}
            <span style={{ fontSize: 18, fontWeight: 800, color: "#1f9b46" }}>
              {" "}
              ₹{product.price}{" "}
            </span>{" "}
            {product.mrp > product.price && (
              <span
                style={{
                  fontSize: 11,
                  color: "#697286",
                  textDecoration: "line-through",
                  marginLeft: 5,
                }}
              >
                {" "}
                ₹{product.mrp}{" "}
              </span>
            )}{" "}
          </div>{" "}
          {qty === 0 ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                add();
              }}
              style={{
                background: "#fff",
                border: "2px solid #ff2d73",
                color: "#ff2d73",
                borderRadius: 14,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 800,
                cursor: "pointer",
                transition: ".15s",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#ff2d73";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#fff";
                e.currentTarget.style.color = "#ff2d73";
              }}
            >
              {" "}
              ADD{" "}
            </button>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#ff2d73",
                borderRadius: 14,
                padding: "6px 10px",
                boxShadow: "0 8px 18px rgba(255,45,115,0.22)",
              }}
            >
              {" "}
              <button
                onClick={remove}
                onClickCapture={(e) => e.stopPropagation()}
                style={{
                  background: "none",
                  border: "none",
                  color: "#fff",
                  fontSize: 18,
                  fontWeight: 700,
                  cursor: "pointer",
                  lineHeight: 1,
                  width: 20,
                  height: 20,
                }}
              >
                {" "}
                −{" "}
              </button>{" "}
              <span
                style={{
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                  minWidth: 18,
                  textAlign: "center",
                }}
              >
                {" "}
                {qty}{" "}
              </span>{" "}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  add();
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#fff",
                  fontSize: 18,
                  fontWeight: 700,
                  cursor: "pointer",
                  lineHeight: 1,
                  width: 20,
                  height: 20,
                }}
              >
                {" "}
                +{" "}
              </button>{" "}
            </div>
          )}{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
