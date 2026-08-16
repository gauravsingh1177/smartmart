import { useEffect, useMemo, useState } from "react";
import { products, topNavTabs } from "../data";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import LocationModal from "./LocationModal";
import LoginModal from "./LoginModal";
import { navbarTabIcons, navbarActionIcons } from "./Icons";

export default function NavbarNew({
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
  const [logoMissing, setLogoMissing] = useState(false);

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
    [],
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderOptions.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [placeholderOptions]);

  useEffect(() => {
    const openAuthModal = () => setLoginModalOpen(true);
    window.addEventListener("smartmart:auth-required", openAuthModal);
    return () =>
      window.removeEventListener("smartmart:auth-required", openAuthModal);
  }, []);

  const handleLocationSelect = (location) => {
    setSelectedLocation(location.name.split(",")[0]);
  };

  const placeholderText = `Search for "${placeholderOptions[placeholderIndex]}"`;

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
            padding: "8px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div
            onClick={() => {
              setActiveTab("all");
              setPage("home");
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              minWidth: 120,
            }}
          >
            {logoMissing ? (
              <span
                style={{
                  display: "inline-flex",
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #7c2ae8 0%, #ff2d73 100%)",
                  color: "#fff",
                  fontWeight: 900,
                  fontSize: 16,
                  boxShadow: "0 10px 24px rgba(124, 42, 232, 0.24)",
                }}
              >
                S
              </span>
            ) : (
              <img
                src="/smartmart-logo.svg"
                alt="SmartMart"
                onError={() => setLogoMissing(true)}
                style={{
                  width: 42,
                  height: 42,
                  objectFit: "contain",
                  borderRadius: 12,
                  background: "#fff",
                  padding: 4,
                  boxShadow: "0 10px 24px rgba(17, 24, 39, 0.08)",
                }}
              />
            )}
            <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: "#172033",
                  letterSpacing: "-0.04em",
                }}
              >
                SmartMart
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  color: "#98a2b3",
                  letterSpacing: "0.02em",
                }}
              >
                Easy shopping ,smart living
              </span>
            </span>
          </div>

          <button
            onClick={() => setLocationModalOpen(true)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "8px 12px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#667085",
            }}
            title="Change location"
          >
            <span
              style={{
                display: "inline-flex",
                width: 20,
                height: 20,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {navbarActionIcons.location}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700 }}>
              {selectedLocation}
            </span>
          </button>

          <div style={{ flex: 1, minWidth: 280, position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                width: 20,
                height: 20,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: 0.55,
              }}
            >
              {navbarActionIcons.search}
            </span>
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveTab("all");
                setPage("home");
              }}
              placeholder=""
              style={{
                width: "100%",
                background: "#f8f9fc",
                border: "1px solid #e5e8f0",
                borderRadius: 12,
                padding: "9px 34px 9px 40px",
                fontSize: 13,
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
            {!searchQuery && (
              <span
                key={placeholderIndex}
                style={{
                  position: "absolute",
                  left: 46,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#97a0b3",
                  fontSize: 13,
                  pointerEvents: "none",
                  animation: "smartmartPlaceholderRoll 420ms ease",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  right: 44,
                }}
              >
                {placeholderText}
              </span>
            )}
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveTab("all");
                  setPage("home");
                }}
                style={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  color: "#667085",
                  cursor: "pointer",
                  fontSize: 14,
                  padding: 4,
                }}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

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
                cursor: "pointer",
                padding: "8px 12px",
                color: "#667085",
                opacity: 0.8,
              }}
              title="Offers"
            >
              <span
                style={{
                  display: "inline-flex",
                  width: 20,
                  height: 20,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {navbarActionIcons.offers}
              </span>
            </button>

            <button
              onClick={() => setPage("categories")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "8px 12px",
                color: "#667085",
                opacity: 0.8,
              }}
              title="Categories"
            >
              <span
                style={{
                  display: "inline-flex",
                  width: 20,
                  height: 20,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {navbarActionIcons.categories}
              </span>
            </button>

            {user?.role === "admin" && (
              <button
                onClick={() => setPage("admin")}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px 12px",
                  color: "#667085",
                  opacity: 0.8,
                }}
                title="Admin Panel"
              >
                <span
                  style={{
                    display: "inline-flex",
                    width: 20,
                    height: 20,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ADM
                </span>
              </button>
            )}

            <button
              onClick={() => setLoginModalOpen(true)}
              style={{
                background: user ? "#f8edff" : "none",
                border: user ? "1px solid #edd8ff" : "none",
                borderRadius: 12,
                cursor: "pointer",
                padding: "8px 10px",
                color: user ? "#7c2ae8" : "#667085",
                display: "inline-flex",
                alignItems: "center",
              }}
              title={user ? `Logged in as ${user.name}` : "Login"}
            >
              <span
                style={{
                  display: "inline-flex",
                  width: 20,
                  height: 20,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {navbarActionIcons.login}
              </span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "8px 12px",
                color: "#667085",
                position: "relative",
              }}
              title="Cart"
            >
              <span
                style={{
                  display: "inline-flex",
                  width: 20,
                  height: 20,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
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

        <div
          style={{
            borderTop: "1px solid #eef1f6",
            padding: "0 16px",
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
                    tab.id === activeTab
                      ? "3px solid #8b30ff"
                      : "3px solid transparent",
                  color: tab.id === activeTab ? "#8b30ff" : "#667085",
                  fontSize: 13,
                  fontWeight: 700,
                  padding: "9px 4px 11px",
                  minWidth: 88,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    width: 18,
                    height: 18,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {navbarTabIcons[tab.id] || tab.icon}
                </span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSelect={handleLocationSelect}
      />
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        setPage={setPage}
      />

      <style>{`@keyframes smartmartPlaceholderRoll { from { opacity: 0; transform: translateY(50%); } to { opacity: 1; transform: translateY(-50%); } }`}</style>
    </>
  );
}
