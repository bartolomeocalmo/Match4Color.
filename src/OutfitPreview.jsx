import React from "react";
import { getContrast } from "./utils";

export default function OutfitPreview({ outfit }) {
  if (!outfit || outfit.length === 0) return null;

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>Outfit generato</h3>
      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          justifyContent: "flex-start",
        }}
      >
        {outfit.map((item, idx) => {
          // crea gradient dai colori della palette
          const gradient = item.palette
            .map((c) => `${c.hex} ${Math.round(c.ratio * 100)}%`)
            .join(", ");

          return (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "10px",
                borderRadius: "12px",
                boxShadow: "0 3px 8px rgba(0,0,0,0.12)",
                backgroundColor: "#fff",
                minWidth: "90px",
                transition: "transform 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "8px",
                  background: `linear-gradient(135deg, ${gradient})`,
                  marginBottom: "6px",
                  border: "1px solid #ddd",
                }}
              ></div>
              <span
                style={{
                  fontWeight: "600",
                  fontSize: "0.85rem",
                  color: getContrast(item.palette[0].hex),
                  textAlign: "center",
                  textTransform: "capitalize",
                }}
              >
                {item.category}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
