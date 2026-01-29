// utils.js
export function hexToHSL(H) {
  if (typeof H !== "string") H = H.toString();
  let r = 0,
    g = 0,
    b = 0;
  if (H.length === 7) {
    r = parseInt(H.substr(1, 2), 16) / 255;
    g = parseInt(H.substr(3, 2), 16) / 255;
    b = parseInt(H.substr(5, 2), 16) / 255;
  }
  let max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  if (max !== min) {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s: s * 100, l: l * 100 };
}

export function HSLToHex(h, s, l) {
  s /= 100;
  l /= 100;
  let c = (1 - Math.abs(2 * l - 1)) * s;
  let x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  let m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (0 <= h && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (60 <= h && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (120 <= h && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (180 <= h && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (240 <= h && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function getContrast(hex) {
  const r = parseInt(hex.substr(1, 2), 16);
  const g = parseInt(hex.substr(3, 2), 16);
  const b = parseInt(hex.substr(5, 2), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 140 ? "#000" : "#fff";
}

// Genera palette per ogni capo, filtrando colori e stile
export function buildPaletteByGarment(baseHSL, style) {
  const capi = ["maglia", "pantalone", "scarpe"];
  const palette = {};

  capi.forEach((capo) => {
    let colors = [];
    if (style === "casual") {
      colors = [
        HSLToHex(
          baseHSL.h,
          Math.max(0, baseHSL.s - 20),
          Math.min(100, baseHSL.l + 10),
        ),
        HSLToHex(
          (baseHSL.h + 30) % 360,
          Math.max(0, baseHSL.s - 10),
          baseHSL.l,
        ),
        "#ffffff",
        "#c2b8a3",
      ];
    } else if (style === "elegant") {
      colors = [
        HSLToHex(
          baseHSL.h,
          Math.max(0, baseHSL.s - 40),
          Math.max(0, baseHSL.l - 10),
        ),
        "#000000",
        "#2c2c2c",
        "#1f3a5f",
      ];
    } else if (style === "street") {
      colors = [
        HSLToHex(baseHSL.h, Math.min(100, baseHSL.s + 20), baseHSL.l),
        HSLToHex((baseHSL.h + 180) % 360, baseHSL.s, baseHSL.l),
        "#ffffff",
        "#000000",
      ];
    }

    if (capo === "scarpe") colors = colors.slice(0, 3); // meno colori per scarpe
    palette[capo] = colors;
  });

  return palette;
}
