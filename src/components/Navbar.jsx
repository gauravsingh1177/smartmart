import { useEffect, useMemo, useState } from "react";
import { products, topNavTabs } from "../data";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import LocationModal from "./LocationModal";
import LoginModal from "./LoginModal";
import { navbarTabIcons, navbarActionIcons } from "./Icons";

export default function Navbar({
  setPage,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
}) {
  const { totalItems, setCartOpen } = useCart();
  const { user } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState("Bengaluru");
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const placeholderOptions = useMemo(
    () => [
      ...products.slice(0, 8).map((item) => item.name),
      "milk",
      "atta",
      "chips",
      "tomato",
      "fish",
      "butter",
      "paneer",
    ],
    []
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderOptions.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [placeholderOptions]);

  const handleLocationSelect = (location) => {
    setSelectedLocation(location.name.split(",")[0]);
  };

  return (
    <>
      <nav
        style={{
          background: "rgba(255,255,255,0.96)",
          backdropFilter: "blur(18px)",
          borderBottom: "1px solid #eceef4",
          position: "sticky",
          top: 0,
          zIndex: 120,
          fontFamily: "'Manrope','Segoe UI',sans-serif",
          boxShadow: "0 8px 24px rgba(21,26,40,0.06)",
        }}
      >
        <div
          style={{
            maxWidth: 1440,
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          {/* Logo */}
          <div
            onClick={() => {
              setActiveTab("all");
              setPage("home");
            }}
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: "#7c2ae8",
              cursor: "pointer",
              letterSpacing: "-0.05em",
              minWidth: 100,
            }}
          >
            smartmart
          </div>

          {/* Location Icon */}
          <button
            onClick={() => setLocationModalOpen(true)}
            style={{
              background: "none",
              border: "none",
              fontSize: 22,
              cursor: "pointer",
              padding: "8px 12px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#667085",
            }}
            title="Change location"
          >
            <span style={{ display: "inline-flex", width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>
              {navbarActionIcons.location}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700 }}>{selectedLocation}</span>
          </button>

          {/* Search */}
          <div style={{ flex: 1, minWidth: 280, position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 16,
                opacity: 0.55,
              }}
            >
              �
            </span>
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveTab("all");
                setPage("home");
              }}
              placeholder={`Search for "${placeholderOptions[placeholderIndex]}"`}
              style={{
                width: "100%",
                background: "#f8f9fc",
                border: "1px solid #e5e8f0",
                borderRadius: 12,
                padding: "12px 14px 12px 44px",
                fontSize: 14,
                color: "#1f2330",
                outline: "none",
                fontFamily: "'Manrope','Segoe UI',sans-serif",
                transition: ".2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#c9cdf9";
                e.target.style.background = "#fff";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e5e8f0";
                e.target.style.background = "#f8f9fc";
              }}
            />
          </div>

          {/* Right Icons */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginLeft: "auto",
            }}
          >
            <button
              onClick={() => setPage("offers")}
              style={{
                background: "none",
                border: "none",
                fontSize: 22,
                cursor: "pointer",
                padding: "8px 12px",
                color: "#667085",
                opacity: 0.7,
              }}
              title="Offers"
            >
              <span style={{ display: "inline-flex", width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>
                {navbarActionIcons.offers}
              </span>
            </button>

            <button
              onClick={() => setPage("categories")}
              style={{
                background: "none",
                border: "none",
                fontSize: 22,
                cursor: "pointer",
                padding: "8px 12px",
                color: "#667085",
                opacity: 0.7,
              }}
              title="Categories"
            >
              <span style={{ display: "inline-flex", width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>
                {navbarActionIcons.categories}
              </span>
            </button>

            <button
              onClick={() => setLoginModalOpen(true)}
              style={{
                background: "none",
                border: "none",
                fontSize: 22,
                cursor: "pointer",
                padding: "8px 12px",
                color: user ? "#ff2d73" : "#667085",
              }}
              title={user ? `Logged in as ${user.name}` : "Login"}
            >
              <span style={{ display: "inline-flex", width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>
                {navbarActionIcons.login}
              </span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              style={{
                background: "none",
                border: "none",
                fontSize: 22,
                cursor: "pointer",
                padding: "8px 12px",
                color: "#667085",
                position: "relative",
              }}
              title="Cart"
            >
              <span style={{ display: "inline-flex", width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>
                {navbarActionIcons.cart}
              </span>
              {totalItems > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    background: "#ff2d73",
                    color: "#fff",
                    borderRadius: "50%",
                    width: 18,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 800,
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          style={{
            borderTop: "1px solid #eef1f6",
            padding: "0 20px",
            overflowX: "auto",
            scrollbarWidth: "none",
          }}
        >
          <div
            style={{
              maxWidth: 1440,
              margin: "0 auto",
              display: "flex",
              gap: 10,
              minWidth: "max-content",
            }}
          >
            {topNavTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setPage("home");
                  setSearchQuery("");
                }}
                style={{
                  background: tab.id === activeTab ? "#f8edff" : "transparent",
                  border: "none",
                  borderBottom:
                    tab.id === activeTab ? "3px solid #8b30ff" : "3px solid transparent",
                  color: tab.id === activeTab ? "#8b30ff" : "#667085",
                  fontSize: 15,
                  fontWeight: 700,
                  padding: "14px 6px 16px",
                  minWidth: 100,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span style={{ display: "inline-flex", width: 18, height: 18, alignItems: "center", justifyContent: "center" }}>
                  {navbarTabIcons[tab.id] || tab.icon}
                </span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Modals */}
      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSelect={handleLocationSelect}
      />
      <LoginModal isOpen={loginModalOpen} onClose={() => setLoginModalOpen(false)} />
    </>
  );
}

