// src/utils/color.js
import { CATEGORIES } from "../constants";

// conversione hex -> HSV
export function hexToHSV(hex) {
  let r = parseInt(hex.substring(1, 3), 16) / 255;
  let g = parseInt(hex.substring(3, 5), 16) / 255;
  let b = parseInt(hex.substring(5, 7), 16) / 255;

  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h,
    s,
    v = max;

  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (d === 0) h = 0;
  else if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;

  h = Math.round(h * 60);
  if (h < 0) h += 360;

  return { h, s, v };
}

// funzione di armonia colore
export function colorHarmony(hsvA, hsvB) {
  const hueDiff = Math.abs(hsvA.h - hsvB.h);
  const hueScore = 1 - Math.min(hueDiff, 360 - hueDiff) / 180;

  const satScore = 1 - Math.abs(hsvA.s - hsvB.s);
  const valScore = 1 - Math.abs(hsvA.v - hsvB.v);

  return hueScore * 0.6 + satScore * 0.25 + valScore * 0.15;
}

// funzione punteggio outfit
export function outfitScore(outfit, categories = CATEGORIES) {
  let score = 0;

  outfit.forEach((a, i) => {
    outfit.forEach((b, j) => {
      if (i >= j) return;

      const weight =
        categories[a.category].weight * categories[b.category].weight;

      a.palette.forEach((ca) => {
        b.palette.forEach((cb) => {
          score +=
            colorHarmony(hexToHSV(ca.hex), hexToHSV(cb.hex)) *
            ca.ratio *
            cb.ratio *
            weight;
        });
      });
    });
  });

  return score;
}
