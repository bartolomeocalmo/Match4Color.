import React from "react";
import { getContrast } from "./utils";

function Palette({
  paletteByGarment,
  selectedColors,
  setSelectedColors,
  loading,
}) {
  if (loading) return <p>Caricamento combinazioni...</p>;
  if (!paletteByGarment || Object.keys(paletteByGarment).length === 0)
    return null;

  const handleColorClick = (garment, color) => {
    setSelectedColors((prev) => {
      const current = prev[garment] || [];
      let updated;
      if (current.includes(color)) {
        updated = current.filter((c) => c !== color); // rimuove se già selezionato
      } else {
        updated = [...current, color]; // aggiunge altrimenti
      }
      return { ...prev, [garment]: updated };
    });
  };

  return (
    <div className="palette">
      {Object.keys(paletteByGarment).map((garmentKey) => (
        <div key={garmentKey} className="garment-palette">
          <h4>{garmentKey.charAt(0).toUpperCase() + garmentKey.slice(1)}</h4>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {paletteByGarment[garmentKey].map((color) => (
              <div
                key={color}
                onClick={() => handleColorClick(garmentKey, color)}
                style={{
                  width: "35px",
                  height: "35px",
                  background: color,
                  border: selectedColors[garmentKey]?.includes(color)
                    ? "3px solid #000"
                    : "1px solid #ccc",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: getContrast(color),
                  fontSize: "0.8rem",
                  borderRadius: "5px",
                }}
              >
                {selectedColors[garmentKey]?.includes(color) ? "✓" : ""}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Palette;
