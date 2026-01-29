import React, { useState } from "react";

// Tipi di capi disponibili
const tipiCapi = ["maglia", "scarpe", "pantalone", "giacca", "accessorio"];

export default function ShopSearch({ selectedColors }) {
  const [negozio, setNegozio] = useState("");

  const handleSearch = () => {
    if (!negozio) return alert("Seleziona un negozio");

    // Filtra solo i capi con almeno un colore selezionato
    const capiSelezionati = Object.keys(selectedColors).filter(
      (capo) => selectedColors[capo]?.length > 0,
    );

    if (capiSelezionati.length === 0)
      return alert("Seleziona almeno un colore per un capo");

    // Costruisci query: per ogni capo, aggiungi colori selezionati
    const queryArray = capiSelezionati.map((capo) => {
      const colori = selectedColors[capo].join(" "); // usa direttamente HEX
      return `${capo} ${colori}`;
    });

    // Combina query in un'unica stringa separata da OR
    const query = queryArray.join(" OR ");

    let url = "";
    switch (negozio) {
      case "amazon":
        url = `https://www.amazon.it/s?k=${encodeURIComponent(query)}`;
        break;
      case "zalando":
        url = `https://www.zalando.it/?q=${encodeURIComponent(query)}`;
        break;
      case "zara":
        url = `https://www.zara.com/it/it/search?searchTerm=${encodeURIComponent(
          query,
        )}`;
        break;
      default:
        return alert("Negozio non supportato");
    }

    // Apri la ricerca in nuova scheda
    window.open(url, "_blank");
  };

  return (
    <div className="shop-search p-4">
      <label className="block mb-2 font-semibold">Scegli il negozio:</label>
      <select
        className="mb-4 p-2 border rounded"
        value={negozio}
        onChange={(e) => setNegozio(e.target.value)}
      >
        <option value="">-- Seleziona --</option>
        <option value="amazon">Amazon</option>
        <option value="zalando">Zalando</option>
        <option value="zara">Zara</option>
      </select>

      <button
        className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        onClick={handleSearch}
      >
        Cerca capo abbigliamento
      </button>
    </div>
  );
}
