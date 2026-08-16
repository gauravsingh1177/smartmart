import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useChat } from "../context/ChatContext";
import { useProducts } from "../context/ProductsContext";
import { isStaffRole } from "../utils/roles";

function formatTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function resolveProduct(chatProduct, catalog = []) {
  if (!chatProduct) return null;
  const id = Number(chatProduct.id);
  if (Number.isFinite(id)) {
    const match = catalog.find((item) => item.id === id);
    if (match) return match;
  }
  const name = String(chatProduct.name || "").toLowerCase();
  return (
    catalog.find((item) => item.name?.toLowerCase() === name) ||
    catalog.find((item) => item.name?.toLowerCase().includes(name)) ||
    null
  );
}

function ChatProductCard({ product, catalog }) {
  const { openProduct, addToCart, setCartOpen, showToast } = useCart();
  const fullProduct = resolveProduct(product, catalog);

  const openDetails = () => {
    if (fullProduct) {
      openProduct(fullProduct);
      return;
    }
    showToast("Product details are not available right now.", "error");
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();
    const id = fullProduct?.id ?? Number(product.id);
    if (!Number.isFinite(id)) {
      showToast("Unable to add this product.", "error");
      return;
    }
    if (addToCart(id)) {
      showToast(`${product.name} added to cart`);
    }
  };

  const handleBuyNow = (event) => {
    event.stopPropagation();
    const id = fullProduct?.id ?? Number(product.id);
    if (!Number.isFinite(id)) {
      showToast("Unable to buy this product.", "error");
      return;
    }
    if (addToCart(id)) {
      setCartOpen(true);
    }
  };

  return (
    <div
      className="product-item chat-product-card"
      role="button"
      tabIndex={0}
      onClick={openDetails}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDetails();
        }
      }}
    >
      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          className="chat-product-image"
        />
      ) : null}
      <strong>{product.name}</strong>
      <p>₹{product.price ?? "-"}</p>
      <small>
        {(product.category || product.cat || "general").toString()}
        {product.unit ? ` · ${product.unit}` : ""}
      </small>
      {product.stock != null && <small>Stock: {product.stock}</small>}
      {product.description && <small>{product.description}</small>}
      <div
        className="chat-product-actions"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="chat-product-btn" onClick={openDetails}>
          Details
        </button>
        <button type="button" className="chat-product-btn primary" onClick={handleAddToCart}>
          Add to cart
        </button>
        <button type="button" className="chat-product-btn accent" onClick={handleBuyNow}>
          Buy now
        </button>
      </div>
    </div>
  );
}

function ProductList({ products = [], catalog = [] }) {
  if (!products.length) return null;
  return (
    <div className="products-list">
      {products.map((product) => (
        <ChatProductCard
          key={product.id || product.name}
          product={product}
          catalog={catalog}
        />
      ))}
    </div>
  );
}

function QuickActionButtons({ items = [], onSelect, className = "suggestions-list" }) {
  if (!items.length) return null;
  return (
    <div className={className}>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className="suggestion-btn"
          onClick={() => onSelect(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function UserDataCard({ userData }) {
  if (!userData) return null;
  return (
    <div className="user-data">
      <table className="user-table">
        <tbody>
          <tr>
            <td>Name</td>
            <td>{userData.name}</td>
          </tr>
          <tr>
            <td>Email</td>
            <td>{userData.email}</td>
          </tr>
          <tr>
            <td>Role</td>
            <td>{userData.role}</td>
          </tr>
          <tr>
            <td>Orders</td>
            <td>{userData.totalOrders ?? userData.totalPurchases ?? 0}</td>
          </tr>
          <tr>
            <td>Total Spent</td>
            <td>₹{Math.round(userData.totalSpent || 0)}</td>
          </tr>
          <tr>
            <td>Segment</td>
            <td>{userData.segment || "unknown"}</td>
          </tr>
          <tr>
            <td>Wishlist</td>
            <td>{userData.wishlistCount ?? 0} items</td>
          </tr>
          <tr>
            <td>Cart</td>
            <td>{userData.cartCount ?? 0} items</td>
          </tr>
          <tr>
            <td>Saved For Later</td>
            <td>{userData.savedForLaterCount ?? 0} items</td>
          </tr>
          <tr>
            <td>Recently Viewed</td>
            <td>{userData.recentlyViewedCount ?? 0} items</td>
          </tr>
        </tbody>
      </table>
      {Array.isArray(userData.preferredCategories) && userData.preferredCategories.length > 0 && (
        <div className="recent-purchases">
          <h4>Preferred categories</h4>
          <ul>
            {userData.preferredCategories.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {Array.isArray(userData.topBehaviorCategories) && userData.topBehaviorCategories.length > 0 && (
        <div className="recent-purchases">
          <h4>Top behavior categories</h4>
          <ul>
            {userData.topBehaviorCategories.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {Array.isArray(userData.recentOrders) && userData.recentOrders.length > 0 && (
        <div className="recent-purchases">
          <h4>Recent orders</h4>
          <ul>
            {userData.recentOrders.map((order) => (
              <li key={order.orderId || order.date}>
                {order.title} · ₹{Math.round(order.totalAmount || 0)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AnalyticsDataCard({ title, rows = [] }) {
  if (!rows.length) return null;
  return (
    <div className="analytics-data">
      {title && <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>}
      {rows.map((row) => (
        <div key={row.label} className="stat">
          <span>{row.label}</span>
          <strong>{row.value}</strong>
        </div>
      ))}
    </div>
  );
}

function InventoryCard({ inventory, predictionSummary }) {
  if (!inventory && !predictionSummary) return null;
  return (
    <div className="inventory-data">
      {inventory && (
        <>
          <div className="inventory-stats">
            <div className="inventory-stat">
              <span>Low stock</span>
              <strong>{inventory.lowStockCount || 0}</strong>
            </div>
            <div className="inventory-stat">
              <span>Out of stock</span>
              <strong>{inventory.outOfStockCount || 0}</strong>
            </div>
          </div>
          {Array.isArray(inventory.lowStockProducts) &&
            inventory.lowStockProducts.length > 0 && (
              <div className="low-stock-list">
                <h4>Low stock products</h4>
                {inventory.lowStockProducts.map((item) => (
                  <div key={item.id || item.name} className="stock-item">
                    <span className="stock-name">{item.name}</span>
                    <span className="stock-qty">{item.stock}</span>
                  </div>
                ))}
              </div>
            )}
        </>
      )}
      {predictionSummary && (
        <div className="low-stock-list">
          <h4>Expiry and prediction</h4>
          <div className="stock-item">
            <span className="stock-name">High expiry risk</span>
            <span className="stock-qty">{predictionSummary.highRisk || 0}</span>
          </div>
          <div className="stock-item">
            <span className="stock-name">Actions required</span>
            <span className="stock-qty">{predictionSummary.actionsRequired || 0}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function RenderMessageData({ data, onAction, catalog }) {
  if (!data) return null;

  const analyticsRows = Array.isArray(data.analyticsRows)
    ? data.analyticsRows
    : data.analytics
      ? [
          { label: "Users", value: data.analytics.totalUsers ?? 0 },
          { label: "Products", value: data.analytics.totalProducts ?? 0 },
          { label: "Orders", value: data.analytics.totalOrders ?? data.analytics.totalPurchases ?? 0 },
          { label: "Revenue", value: `₹${Math.round(data.analytics.totalRevenue ?? 0)}` },
        ]
      : [];

  const salesRows = data.sales
    ? [
        { label: "Revenue", value: `₹${Math.round(data.sales.totalRevenue ?? 0)}` },
        { label: "Transactions", value: data.sales.totalTransactions ?? 0 },
        { label: "Items sold", value: data.sales.totalItemsSold ?? 0 },
        { label: "Average order", value: `₹${Math.round(data.sales.averageOrderValue ?? 0)}` },
      ]
    : [];

  return (
    <div className="message-data">
      <ProductList products={data.products} catalog={catalog} />
      <UserDataCard userData={data.userData} />
      <AnalyticsDataCard title={data.analyticsTitle} rows={analyticsRows} />
      <AnalyticsDataCard title="Sales summary" rows={salesRows} />
      <InventoryCard inventory={data.inventory} predictionSummary={data.predictionSummary} />
      {Array.isArray(data.categories) && data.categories.length > 0 && (
        <QuickActionButtons items={data.categories} onSelect={onAction} className="categories-list" />
      )}
      {Array.isArray(data.quickActions) && data.quickActions.length > 0 && (
        <QuickActionButtons items={data.quickActions} onSelect={onAction} />
      )}
      {Array.isArray(data.suggestions) && data.suggestions.length > 0 && (
        <QuickActionButtons items={data.suggestions} onSelect={onAction} />
      )}
    </div>
  );
}

export default function Chatbot() {
  const { user } = useAuth();
  const { products } = useProducts();
  const { cartOpen, selectedProduct } = useCart();
  const { messages, isLoading, sendMessage, clearChat } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef(null);

  const isAdmin = isStaffRole(user?.role);

  const layerClass = [
    "chatbot-layer",
    cartOpen ? "cart-open" : "",
    selectedProduct ? "product-open" : "",
    isOpen ? "chat-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const tips = useMemo(
    () =>
      isAdmin
        ? [
            "Show AI decision center",
            "Which products should I reorder today?",
            "Show business insights today",
          ]
        : user
          ? [
            "I want to buy shoes",
            "Find dairy products",
            "Show my recent orders",
          ]
          : [
            "I want to buy shoes",
            "Find dairy products",
            "Show grocery offers",
          ],
    [isAdmin, user],
  );

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isLoading, isOpen, messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text) return;
    setInputValue("");
    await sendMessage(text);
  };

  const handleQuickAction = async (value) => {
    setInputValue("");
    await sendMessage(value);
  };

  const content = (
    <div className={layerClass}>
      <button
        className="chatbot-toggle-btn"
        onClick={() => setIsOpen((value) => !value)}
        title={isOpen ? "Close AI assistant" : "Open AI assistant"}
        aria-label="Toggle AI assistant"
      >
        <span className="chat-icon" aria-hidden="true">
          ✨
        </span>
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="chatbot-backdrop"
            aria-label="Close chatbot"
            onClick={() => setIsOpen(false)}
          />
          <div className="chatbot-shell">
            <div className="chatbot-container">
              <div className="chatbot-header">
                <div className="header-title">
                  <h3>SmartMart AI</h3>
                </div>
                <button
                  className="chatbot-close-btn"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chatbot"
                >
                  ✕
                </button>
              </div>

              <div className="chatbot-messages">
                {messages.map((msg, index) => (
                  <div key={msg.id || index} className={`message ${msg.sender}`}>
                    <div className="message-content">
                      <p className="message-text">{msg.text}</p>
                      {msg.sender === "bot" && (
                        <RenderMessageData
                          data={msg.data}
                          onAction={handleQuickAction}
                          catalog={products}
                        />
                      )}
                    </div>
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </div>
                ))}

                {isLoading && (
                  <div className="message bot loading">
                    <div className="message-content">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="chatbot-tips">
                <span className="chatbot-tips-label">
                  {isAdmin ? "Shortcuts" : "Try"}
                </span>
                <QuickActionButtons
                  items={tips}
                  onSelect={handleQuickAction}
                  className="suggestions-list compact"
                />
              </div>

              <div className="chatbot-input-area">
                <form onSubmit={handleSendMessage} className="chat-form">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={
                      user
                        ? isAdmin
                          ? "Users, sales, inventory..."
                          : "e.g. I want to buy shoes..."
                        : "e.g. I want to buy milk..."
                    }
                    className="chat-input"
                    autoComplete="off"
                  />
                  <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="send-btn"
                    aria-label="Send message"
                  >
                    ➤
                  </button>
                </form>
                <button className="clear-btn" onClick={clearChat}>
                  Clear
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : content;
}
