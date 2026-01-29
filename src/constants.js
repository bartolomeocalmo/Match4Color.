// src/constants.js
export const CATEGORIES = {
  top: {
    label: "Top",
    examples: ["t-shirt", "camicia", "felpa", "maglione"],
    weight: 0.3,
    mandatory: true,
  },
  bottom: {
    label: "Bottom",
    examples: ["jeans", "pantaloni", "gonna"],
    weight: 0.25,
    mandatory: true,
  },
  shoes: {
    label: "Shoes",
    examples: ["sneakers", "stivali", "eleganti"],
    weight: 0.2,
    mandatory: true,
  },
  outerwear: {
    label: "Outerwear",
    examples: ["giubbino", "cappotto", "blazer"],
    weight: 0.35,
    mandatory: false,
  },
  hat: {
    label: "Hat",
    examples: ["cappello", "beanie", "cap"],
    weight: 0.1,
    mandatory: false,
  },
  scarf: {
    label: "Scarf",
    examples: ["sciarpa"],
    weight: 0.08,
    mandatory: false,
  },
  bag: {
    label: "Bag",
    examples: ["borsa", "zaino"],
    weight: 0.1,
    mandatory: false,
  },
  belt: {
    label: "Belt",
    examples: ["cintura"],
    weight: 0.05,
    mandatory: false,
  },
};

// ordine di priorità per il matching
export const DOMINANT_PRIORITY = ["outerwear", "top", "bottom", "shoes"];
