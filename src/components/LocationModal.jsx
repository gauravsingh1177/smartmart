import { useMemo, useState } from "react";

export default function LocationModal({ isOpen, onClose, onSelect }) {
  const [searchInput, setSearchInput] = useState("");

  const savedLocations = useMemo(
    () => [
      {
        id: "other-1",
        label: "Other",
        distance: "61 m",
        address:
          "venkatamma boys hostel, kashi food, No 7, 12th Main Rd, Mathikere, Bengaluru",
      },
      {
        id: "work",
        label: "Work",
        distance: "68 m",
        address:
          "Hotel Mountain Paradise, 112 MSR College Rd, HMR Layout, Gokula Extension, Bengaluru",
      },
      {
        id: "other-2",
        label: "Other",
        distance: "148 m",
        address:
          "Global PG, 3rd floor, 2nd Cross, Mathikere Extension, Bengaluru",
      },
    ],
    [],
  );

  const filteredLocations = savedLocations.filter((loc) =>
    `${loc.label} ${loc.address}`
      .toLowerCase()
      .includes(searchInput.toLowerCase()),
  );

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onSelect({
          name: `Current location (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`,
          lat: coords.latitude,
          lng: coords.longitude,
        });
        onClose();
      },
      () => {},
    );
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.48)",
        display: "grid",
        placeItems: "center",
        zIndex: 210,
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#f4f6fa",
          borderRadius: 24,
          width: "min(720px,100%)",
          maxHeight: "86vh",
          overflow: "auto",
          boxShadow: "0 26px 54px rgba(0,0,0,0.18)",
          fontFamily: "'Manrope','Segoe UI',sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 22px",
            background: "#fff",
            borderBottom: "1px solid #e9edf4",
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 900, color: "#101828" }}>
            Your Location
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 26,
              cursor: "pointer",
              color: "#98a2b3",
            }}
          >
            ?
          </button>
        </div>

        <div style={{ padding: 18 }}>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search a new address"
            style={{
              width: "100%",
              borderRadius: 12,
              border: "1px solid #d9deea",
              background: "#fff",
              padding: "14px 16px",
              fontSize: 16,
              outline: "none",
              marginBottom: 14,
            }}
          />

          <div
            style={{
              background: "#fff",
              border: "1px solid #d9deea",
              borderRadius: 16,
              overflow: "hidden",
              marginBottom: 22,
            }}
          >
            <button
              type="button"
              onClick={useCurrentLocation}
              style={{
                width: "100%",
                textAlign: "left",
                border: "none",
                background: "#fff",
                padding: "16px 18px",
                fontWeight: 800,
                fontSize: 20,
                color: "#ff2d73",
                cursor: "pointer",
              }}
            >
              ? Use My Current Location
            </button>
            <button
              type="button"
              onClick={() => {
                onSelect({
                  name: "Add New Address",
                  lat: null,
                  lng: null,
                  isNew: true,
                });
                onClose();
              }}
              style={{
                width: "100%",
                textAlign: "left",
                border: "none",
                borderTop: "1px solid #eceff6",
                background: "#fff",
                padding: "16px 18px",
                fontWeight: 800,
                fontSize: 20,
                color: "#ff2d73",
                cursor: "pointer",
              }}
            >
              + Add New Address
            </button>
          </div>

          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: "#101828",
              marginBottom: 12,
            }}
          >
            Saved Addresses
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {filteredLocations.map((location) => (
              <button
                key={location.id}
                type="button"
                onClick={() => {
                  onSelect({ name: location.address, lat: null, lng: null });
                  onClose();
                }}
                style={{
                  background: "#fff",
                  border: "1px solid #d9deea",
                  borderRadius: 14,
                  padding: "14px 16px",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{ fontSize: 20, fontWeight: 800, color: "#111827" }}
                >
                  {location.label}{" "}
                  <span style={{ color: "#667085", fontWeight: 700 }}>
                    - {location.distance}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 14,
                    color: "#667085",
                    lineHeight: 1.45,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {location.address}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
