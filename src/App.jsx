import { useState, useEffect } from "react";
import ColorPicker from "./ColorPicker";
import GarmentSelector from "./GarmentSelector";
import StyleSelector from "./StyleSelector";
import Palette from "./Palette";
import ShareLink from "./ShareLink";
import { hexToHSL, buildPaletteByGarment, getContrast } from "./utils";
import Toast from "./Toast";
import ImageColorPicker from "./ImageColorPicker";
import { Link } from "react-router-dom";
import GoogleLogin from "./GoogleLogin";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "firebase/firestore";
import ShopSearch from "./ShopSearch";

// NUOVI IMPORT
import { CATEGORIES, DOMINANT_PRIORITY } from "./constants";
import { outfitScore, hexToHSV } from "./utils/color";
import { GARMENTS } from "./data/garments";
import OutfitPreview from "./OutfitPreview";

function App() {
  const [baseColor, setBaseColor] = useState("#2980b9");
  const [garment, setGarment] = useState("top");
  const [style, setStyle] = useState("casual");
  const [paletteByGarment, setPaletteByGarment] = useState({});
  const [loading, setLoading] = useState(false);
  const [showActionButtons, setShowActionButtons] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [user, setUser] = useState(null);
  const [generatedOutfit, setGeneratedOutfit] = useState([]);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light",
  );

  const [savedOutfits, setSavedOutfits] = useState([]);
  const [selectedColors, setSelectedColors] = useState({
    maglia: [],
    pantalone: [],
    scarpe: [],
  });

  // NUOVI STATI
  const [currentOutfit, setCurrentOutfit] = useState([]);
  const [currentScore, setCurrentScore] = useState(0);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // Carica outfit salvati
  useEffect(() => {
    const loadOutfits = async () => {
      if (!user) {
        const localOutfits =
          JSON.parse(localStorage.getItem("savedOutfits")) || [];
        setSavedOutfits(localOutfits);
        return;
      }

      try {
        const q = query(
          collection(db, "outfits"),
          where("userId", "==", user.uid),
        );
        const snapshot = await getDocs(q);
        const outfits = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setSavedOutfits(outfits);
      } catch (err) {
        console.error("Errore caricamento Firestore:", err);
        setSavedOutfits([]);
      }
    };

    loadOutfits();
  }, [user]);

  const generatePalette = () => {
    setLoading(true);
    setPaletteByGarment({});
    setGeneratedOutfit([]); // reset per far ridisegnare OutfitPreview
    setTimeout(() => {
      const baseHSL = hexToHSL(baseColor);
      const palette = buildPaletteByGarment(baseHSL, style);
      setPaletteByGarment(palette);

      // Costruisco l'outfit array basato sui garment principali
      const outfit = Object.keys(palette).map((cat) => ({
        category: cat,
        palette: palette[cat].map((c) => ({ hex: c, ratio: 1 })),
      }));
      setGeneratedOutfit(outfit);

      setLoading(false);
      setShowActionButtons(true);

      // Reset selezioni
      setSelectedColors({
        maglia: [],
        pantalone: [],
        scarpe: [],
      });
    }, 300);
  };

  // NUOVA FUNZIONE: generazione outfit smart con categorie e punteggio
  const generateSmartOutfit = () => {
    const outfit = [];

    DOMINANT_PRIORITY.forEach((cat) => {
      const garmentsInCat = GARMENTS.filter((g) => g.category === cat);
      if (garmentsInCat.length > 0) {
        outfit.push(garmentsInCat[0]); // prende il primo, si può randomizzare
      }
    });

    setCurrentOutfit(outfit);
    const score = outfitScore(outfit, CATEGORIES);
    setCurrentScore(score);

    setShowActionButtons(true);
  };

  const saveOutfit = async () => {
    const outfitToSave = {
      baseColor,
      garment,
      style,
      generatedOutfit: currentOutfit,
      score: currentScore,
      name: "",
    };

    if (!user) {
      const newList = [outfitToSave, ...savedOutfits];
      setSavedOutfits(newList);
      localStorage.setItem("savedOutfits", JSON.stringify(newList));
    } else {
      try {
        const docRef = await addDoc(collection(db, "outfits"), {
          ...outfitToSave,
          userId: user.uid,
        });
        setSavedOutfits([{ ...outfitToSave, id: docRef.id }, ...savedOutfits]);
      } catch (err) {
        console.error("Errore salvataggio Firestore:", err);
      }
    }

    setToastMessage("Outfit salvato!");
    setShowToast(true);
  };

  const loadOutfit = (outfit) => {
    setBaseColor(outfit.baseColor);
    setGarment(outfit.garment);
    setStyle(outfit.style);

    const baseHSL = hexToHSL(outfit.baseColor);
    setPaletteByGarment(buildPaletteByGarment(baseHSL, outfit.style));
    setCurrentOutfit(outfit.generatedOutfit || []);
    setCurrentScore(outfit.score || 0);

    setShowActionButtons(true);
    setSelectedColors({
      maglia: [],
      pantalone: [],
      scarpe: [],
    });
  };

  const deleteOutfit = async (idx) => {
    const outfit = savedOutfits[idx];
    const newList = savedOutfits.filter((_, i) => i !== idx);
    setSavedOutfits(newList);

    if (!user) {
      localStorage.setItem("savedOutfits", JSON.stringify(newList));
    } else if (outfit.id) {
      try {
        await deleteDoc(doc(db, "outfits", outfit.id));
      } catch (err) {
        console.error("Errore eliminazione Firestore:", err);
      }
    }
  };

  return (
    <div className={`container ${theme}`}>
      <div className="top-bar">
        <GoogleLogin onUserChange={setUser} />
        <div className="theme-switcher">
          <button onClick={toggleTheme}>
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
      </div>

      <h1>Match4Color</h1>
      <p>Seleziona un colore e scopri gli abbinamenti perfetti</p>

      <div className="color-row">
        <ColorPicker baseColor={baseColor} setBaseColor={setBaseColor} />
        <ImageColorPicker setBaseColor={setBaseColor} />
      </div>

      <GarmentSelector garment={garment} setGarment={setGarment} />
      <StyleSelector style={style} setStyle={setStyle} />

      <div style={{ marginTop: "15px" }}>
        <button onClick={generateSmartOutfit}>TROVA COMBINAZIONI</button>
      </div>

      <Palette
        paletteByGarment={paletteByGarment}
        selectedColors={selectedColors}
        setSelectedColors={setSelectedColors}
        loading={loading}
      />
      <OutfitPreview outfit={generatedOutfit} />

      {/* Mostra outfit e punteggio */}
      {currentOutfit.length > 0 && <OutfitPreview outfit={currentOutfit} />}

      {showActionButtons && (
        <div
          className="action-buttons"
          style={{ marginTop: "10px", display: "flex", gap: "10px" }}
        >
          <ShareLink baseColor={baseColor} garment={garment} style={style} />
          <button onClick={saveOutfit}>💾 Salva Outfit</button>
          <ShopSearch selectedColors={selectedColors} />
        </div>
      )}

      <div className="saved-outfits">
        <h3>I miei outfit salvati</h3>
        {savedOutfits.length === 0 && <p>Nessun outfit salvato</p>}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {savedOutfits.map((o, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                className="color-card"
                style={{
                  background: o.baseColor,
                  color: getContrast(o.baseColor),
                  cursor: "pointer",
                }}
                title={`${o.garment} - ${o.style} - ${o.baseColor}`}
                onClick={() => loadOutfit(o)}
              >
                {o.baseColor}
              </div>
              <input
                type="text"
                className="saved-outfit-name"
                placeholder="Nome outfit"
                defaultValue={o.name}
                onBlur={(e) => {
                  const newList = [...savedOutfits];
                  newList[idx].name = e.target.value;
                  setSavedOutfits(newList);
                  if (!user) {
                    localStorage.setItem(
                      "savedOutfits",
                      JSON.stringify(newList),
                    );
                  }
                }}
              />
              <button
                className="delete-outfit"
                onClick={() => deleteOutfit(idx)}
                style={{
                  marginTop: "5px",
                  padding: "4px 10px",
                  fontSize: "0.9rem",
                }}
              >
                🗑️ Elimina
              </button>
            </div>
          ))}
        </div>
      </div>

      <Toast
        message={toastMessage}
        show={showToast}
        onClose={() => setShowToast(false)}
      />

      <footer className="footer">
        <div>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Termini e Condizioni</Link>
        </div>
        <div style={{ fontSize: "0.8rem", opacity: 0.7 }}>
          &copy; {new Date().getFullYear()} Match4Color. Tutti i diritti
          riservati.
        </div>
      </footer>
    </div>
  );
}

export default App;
