// Shared by the generators: the display face (Anton, outlined, because SVGs
// shown through <img> cannot load fonts), the two colour themes, and a seeded
// random source so every build draws the same picture.
import opentype from "opentype.js";

export const font = opentype.loadSync(new URL("./fonts/Anton-Regular.ttf", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"));
const UPM = font.unitsPerEm;
export const capH = (size) => (font.tables.os2.sCapHeight / UPM) * size;
export const width = (text, size) => font.getAdvanceWidth(text, size);
export const outline = (text, x, y, size) => font.getPath(text, x, y, size).toPathData(1);

export const themes = {
  light: { ink: "#0a0a0a", silver: "#a3a9b1", rain: "#8e949b", mist: "#e6e8eb", label: "#59636e", ground: "#ffffff", fit: "#7d848c" },
  dark: { ink: "#f0f2f4", silver: "#7d8590", rain: "#6e7681", mist: "#2a3038", label: "#9198a1", ground: "#0d1117", fit: "#a2a9b1" },
};
export const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const out = "cubic-bezier(.16,1,.3,1)";

// deterministic randomness: the storm is identical on every build
export function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
