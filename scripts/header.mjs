// Generates every SVG in assets/ for the profile README: the storm header,
// the LinkedIn action and the stack strip, each in light and dark, plus
// narrow versions of the header and stack for phones.
//
// Display type is Anton (SIL OFL, scripts/fonts/), converted to outlines,
// because SVGs shown through <img> cannot load fonts.
//
// Run: npm install && npm run build
import { writeFileSync, mkdirSync } from "node:fs";
import opentype from "opentype.js";
import { siPython, siPytorch, siPandas, siNumpy, siGnubash } from "simple-icons";
import mdi from "@iconify-json/mdi/icons.json" with { type: "json" };

const font = opentype.loadSync(new URL("./fonts/Anton-Regular.ttf", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"));
const UPM = font.unitsPerEm;
const capH = (size) => (font.tables.os2.sCapHeight / UPM) * size;
const width = (text, size) => font.getAdvanceWidth(text, size);
const outline = (text, x, y, size) => font.getPath(text, x, y, size).toPathData(1);

const themes = {
  light: { ink: "#0a0a0a", silver: "#a3a9b1", rain: "#8e949b", mist: "#e6e8eb", label: "#59636e", ground: "#ffffff", fit: "#7d848c" },
  dark: { ink: "#f0f2f4", silver: "#7d8590", rain: "#6e7681", mist: "#2a3038", label: "#9198a1", ground: "#0d1117", fit: "#a2a9b1" },
};
const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const out = "cubic-bezier(.16,1,.3,1)";

// deterministic randomness: the storm is identical on every build
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// One outlined glyph per character, drawn at size 100 with its baseline at 0,
// so rain letters can be placed with <use> and a scale.
const RAIN = "DATACLOUD0123456789SCIENCEPYTHONTORCH";
const glyphDefs = () =>
  [...new Set(RAIN)]
    .map((ch) => `<path id="g${ch}" d="${outline(ch, 0, 0, 100)}"/>`)
    .join("");
const glyph = (ch, x, y, size, extra = "") =>
  `<use href="#g${ch}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size / 100).toFixed(3)})"${extra}/>`;

// ---------------------------------------------------------------------------
// Ink test: is a point inside an outlined path? (nonzero winding over the
// flattened contours). Used so the storm only sheds from real letter strokes.

function inkTest(pathObj) {
  const polys = [];
  let cur = [], px = 0, py = 0;
  for (const c of pathObj.commands) {
    if (c.type === "M") { if (cur.length) polys.push(cur); cur = [[c.x, c.y]]; px = c.x; py = c.y; }
    else if (c.type === "L") { cur.push([c.x, c.y]); px = c.x; py = c.y; }
    else if (c.type === "Q") {
      for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; cur.push([u * u * px + 2 * u * t * c.x1 + t * t * c.x, u * u * py + 2 * u * t * c.y1 + t * t * c.y]); }
      px = c.x; py = c.y;
    } else if (c.type === "C") {
      for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; cur.push([u ** 3 * px + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t ** 3 * c.x, u ** 3 * py + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t ** 3 * c.y]); }
      px = c.x; py = c.y;
    } else if (c.type === "Z") { if (cur.length) polys.push(cur); cur = []; }
  }
  if (cur.length) polys.push(cur);
  return (x, y) => {
    let w = 0;
    for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      const side = (xi - xj) * (y - yj) - (x - xj) * (yi - yj);
      if (yj <= y) { if (yi > y && side > 0) w++; }
      else if (yi <= y && side < 0) w--;
    }
    return w !== 0;
  };
}

// ---------------------------------------------------------------------------
// Header: CLOUD erodes into letters; the letters leave its strokes, ride one
// wind path, and land as the scatter plot.

const layouts = {
  wide: {
    W: 1200, H: 650,
    cloud: { x: -8, top: 14, w: 910 },
    plot: { x0: 690, x1: 1188, yTop: 446, yBot: 596 },
    wind: { x: 780, y: 404 },
    name: { x: -2, base: 562, w: 600 },
    label: { size: 16, y: 604 },
    rain: 1100,
  },
  narrow: {
    W: 600, H: 720,
    cloud: { x: -4, top: 10, w: 600 },
    plot: { x0: 24, x1: 588, yTop: 338, yBot: 500 },
    wind: { x: 330, y: 300 },
    name: { x: -2, base: 640, w: 596 },
    label: { size: 21, y: 690 },
    rain: 760,
  },
};

function header(c, L) {
  const rand = rng(7);
  const id = (n) => `${n}-${L.W}`;
  const pick = (s) => s[Math.floor(rand() * s.length)];

  // CLOUD
  const cSize = (L.cloud.w / width("CLOUD", 100)) * 100;
  const cH = capH(cSize);
  const base = L.cloud.top + cH;
  const cloudPath = font.getPath("CLOUD", L.cloud.x, base, cSize);
  const ink = inkTest(cloudPath);
  const cloud = cloudPath.toPathData(1);

  // where the strokes break: points inside the ink in the lower band
  const bandTop = base - cH * 0.24;
  const stems = [];
  for (let k = 0; k < 8000 && stems.length < 900; k++) {
    const x = L.cloud.x + rand() * L.cloud.w;
    const y = bandTop + rand() ** 0.6 * (base - bandTop);
    if (ink(x, y)) stems.push([x, y]);
  }

  // the erosion mask: solid above the band, ragged columns into it, then
  // only small letter shapes survive. A cover over the band fades out, so
  // CLOUD starts whole and visibly loses its lower edge as the letters leave.
  const drips = [], crumble = [], cover = [];
  for (let x = L.cloud.x; x < L.cloud.x + L.cloud.w; x += 4) {
    const d = (base - bandTop) * (0.1 + rand() ** 2 * 0.8);
    drips.push(`<rect x="${x.toFixed(1)}" y="${(bandTop - 1).toFixed(1)}" width="4.4" height="${d.toFixed(1)}" fill="#fff"/>`);
    cover.push(`<rect class="col" style="animation-delay:${(0.2 + rand() * 1.0).toFixed(2)}s" x="${(x - 0.5).toFixed(1)}" y="${(bandTop - 1).toFixed(1)}" width="5.2" shape-rendering="crispEdges" height="${(base - bandTop + 30).toFixed(1)}" fill="#fff"/>`);
  }
  for (let y = bandTop; y < base + 8; y += 6.5) {
    const depth = (y - bandTop) / (base - bandTop);
    for (let x = L.cloud.x; x < L.cloud.x + L.cloud.w; x += 6) {
      if (rand() < depth ** 1.1 * 0.85) continue;
      const s = (7 + rand() * 7) * (1 - depth * 0.4);
      crumble.push(glyph(pick(RAIN), x + (rand() - 0.5) * 4, y + s * 0.7, s, ` fill="#fff"`));
    }
  }

  // the data: 64 points around a logistic curve, same model as before
  const { x0, x1, yTop, yBot } = L.plot;
  const f = (t) => yBot - (yBot - yTop) / (1 + Math.exp(-9 * (t - 0.5)));
  const pts = Array.from({ length: 64 }, (_, i) => {
    const t = (i + rand() * 0.8) / 64;
    return {
      x: x0 + t * (x1 - x0),
      y: f(t) + (rand() - 0.5) * (yBot - yTop) * 0.42 * (1 - Math.abs(t - 0.5)),
      ch: pick("0123456789"),
      s: 15 + rand() * 7,
    };
  });
  const curve = Array.from({ length: 81 }, (_, i) => {
    const t = i / 80;
    return `${i ? "L" : "M"}${(x0 + t * (x1 - x0)).toFixed(1)} ${f(t).toFixed(1)}`;
  }).join(" ");

  // one wind path: drop from the stroke, bend through the wind point, land
  const at = (o, p, t) => {
    const a = [o[0], o[1] + 60], b = [L.wind.x + (p.x - L.wind.x) * 0.25, L.wind.y];
    const u = 1 - t;
    return [
      u ** 3 * o[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t ** 3 * p.x,
      u ** 3 * o[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t ** 3 * p.y,
    ];
  };
  // each letter starts on the stroke it left and travels to where it is drawn
  const travel = (o, x, y, mid, delay, dur) =>
    ` style="--dx:${(o[0] - x).toFixed(0)}px;--dy:${(o[1] - y).toFixed(0)}px;--mx:${(mid[0] - x).toFixed(0)}px;--my:${(mid[1] - y).toFixed(0)}px;animation-delay:${delay.toFixed(2)}s;animation-duration:${dur.toFixed(2)}s"`;

  // the rain, back to front: spent rain gray, silver mid-fall, ink at the break
  const layers = { r: [], s: [], i: [] };
  for (let i = 0; i < L.rain; i++) {
    const o = stems[Math.floor(rand() * stems.length)];
    const p = pts[Math.floor(rand() * pts.length)];
    const t = rand() ** 2.3 * 0.94;
    const [cx, cy] = at(o, p, t);
    const spread = 4 + t * 34;
    const x = cx + (rand() - 0.5) * spread, y = cy + (rand() - 0.5) * spread * 0.6;
    const tiny = rand() < 0.45;
    const s = tiny ? 3 + rand() * 3 : (14 - t * 9) * (0.7 + rand() * 0.3);
    const tone = t < 0.22 ? "i" : t < 0.55 ? "s" : "r";
    const mid = at(o, p, t / 2);
    layers[tone].push(`<g class="fly ${tone}"${travel(o, x, y, mid, 0.35 + rand() * 0.9 + t * 0.4, 1.1 + t * 0.9)}>${glyph(pick(RAIN), x, y, s)}</g>`);
  }
  const landed = pts.map((p, i) => {
    const o = stems[Math.floor(rand() * stems.length)];
    const x = p.x - p.s * 0.22, y = p.y + p.s * 0.36;
    return `<g class="fly land"${travel(o, x, y, at(o, p, 0.5), 1.0 + (i / 64) * 0.9, 1.7)}>${glyph(p.ch, x, y, p.s)}</g>`;
  }).join("");

  // the name
  const nSize = (L.name.w / width("ZAKARIYAE HEDDAD", 100)) * 100;
  const name = outline("ZAKARIYAE HEDDAD", L.name.x, L.name.base, nSize);
  const label = L.W > 800
    ? "DATA SCIENCE &amp; CLOUD COMPUTING  ·  ENSAO, OUJDA  ·  YEAR 3"
    : "DATA SCIENCE &amp; CLOUD  ·  ENSAO, OUJDA";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.W} ${L.H}" width="${L.W}" height="${L.H}" role="img" aria-label="CLOUD breaking into a storm of letters that land as a scatter plot. Zakariyae Heddad. Data Science and Cloud Computing, ENSAO Oujda.">
<style>
  .ink { fill: ${c.ink}; }
  .i { fill: ${c.ink}; } .s { fill: ${c.silver}; } .r { fill: ${c.rain}; } .land { fill: ${c.ink}; }
  .lab { font: 600 ${L.label.size}px ${sans}; letter-spacing: ${L.label.size * 0.16}px; fill: ${c.label}; }
  .axis { stroke: ${c.mist}; stroke-width: 1.5; }
  .fit { fill: none; stroke: ${c.fit}; stroke-width: ${L.W > 800 ? 3 : 4.5}; stroke-linecap: round;
         stroke-dasharray: 1400; stroke-dashoffset: 1400; animation: draw 1.4s 2.7s cubic-bezier(.65,0,.35,1) forwards; }
  .fly { opacity: 0; animation: fly 1.4s ${out} forwards; }
  .col { transform-box: fill-box; transform-origin: top; animation: erode .9s ${out} forwards; }
  @keyframes fly {
    0% { opacity: 0; transform: translate(var(--dx), var(--dy)); }
    12% { opacity: 1; }
    50% { transform: translate(var(--mx), var(--my)); }
    100% { opacity: 1; transform: none; }
  }
  @keyframes erode { to { transform: scaleY(0); } }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .fly { animation: none; opacity: 1; }
    .col { animation: none; transform: scaleY(0); }
    .fit { animation: none; stroke-dashoffset: 0; }
  }
</style>
<defs>${glyphDefs()}
<mask id="${id("m")}" maskUnits="userSpaceOnUse" x="0" y="0" width="${L.W}" height="${L.H}">
<rect width="${L.W}" height="${L.H}" fill="#000"/>
<rect x="0" y="0" width="${L.W}" height="${bandTop.toFixed(1)}" fill="#fff"/>
${drips.join("")}
${crumble.join("")}
${cover.join("")}
</mask></defs>
<path class="ink" d="${cloud}" mask="url(#${id("m")})"/>
<line class="axis" x1="${x0}" x2="${x1}" y1="${yBot + 34}" y2="${yBot + 34}"/>
${layers.r.join("")}
${layers.s.join("")}
${layers.i.join("")}
${landed}
<path class="fit" d="${curve}"/>
<path class="ink" d="${name}"/>
<text class="lab" x="0" y="${L.label.y}">${label}</text>
</svg>
`;
}

// ---------------------------------------------------------------------------
// LinkedIn: a solid slab, the page's one action; its right edge breaks up
// the same way CLOUD does.

function linkedin(c) {
  const rand = rng(11);
  const h = 64, size = 30;
  const text = "LINKEDIN";
  const tw = width(text, size);
  const solid = 28 + tw + 22 + 22 + 30; // pad, text, gap, arrow, pad
  const band = 34;
  const ty = h / 2 + capH(size) / 2;
  const ax = 28 + tw + 22, ay = h / 2;
  const rows = [], crumbs = [], debris = [];
  for (let y = 0; y < h; y += 4) {
    rows.push(`<rect x="${solid - 1}" y="${y}" width="${(1 + rand() ** 1.6 * band * 0.8).toFixed(1)}" height="4.4" fill="#fff"/>`);
  }
  for (let i = 0; i < 70; i++) {
    const s = 6 + rand() * 6;
    crumbs.push(glyph(RAIN[Math.floor(rand() * RAIN.length)], solid + rand() * band, rand() * h + s * 0.35, s, ` fill="#fff"`));
  }
  for (let i = 0; i < 40; i++) {
    const t = rand() ** 1.2;
    const s = rand() < 0.4 ? 3 + rand() * 3 : 11 - t * 5;
    const spread = (h - 14) * (1 - t * 0.5);
    debris.push(glyph(RAIN[Math.floor(rand() * RAIN.length)], solid + band - 4 + t * 70, h / 2 + s * 0.36 + (rand() - 0.5) * spread, s,
      ` fill="${t < 0.4 ? c.ink : c.rain}" opacity="${(1 - t * 0.6).toFixed(2)}"`));
  }
  const W = Math.ceil(solid + band + 72);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="LinkedIn">
<defs>${glyphDefs()}
<mask id="lm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${h}">
<rect width="${W}" height="${h}" fill="#000"/>
<rect width="${solid}" height="${h}" fill="#fff"/>
${rows.join("")}
${crumbs.join("")}
</mask></defs>
<rect width="${solid + band}" height="${h}" fill="${c.ink}" mask="url(#lm)"/>
<path d="${outline(text, 28, ty, size)}" fill="${c.ground}"/>
<path d="M${ax} ${ay + 9}L${ax + 18} ${ay - 9}M${ax + 5} ${ay - 9}H${ax + 18}V${ay + 4}" fill="none" stroke="${c.ground}" stroke-width="3.2" stroke-linecap="square"/>
${debris.join("")}
</svg>
`;
}

// ---------------------------------------------------------------------------
// Stack: each tool's logo beside its name, split by silver slashes. Wraps into
// rows on phones. Logos are Simple Icons (CC0) and, for AWS, which Simple Icons
// no longer carries, Material Design Icons (Apache 2.0), drawn in the ink colour.

const mdiPath = (name) => mdi.icons[name].body.match(/ d="([^"]+)"/)[1];
// box: the logo's visible bounds in its 24-unit source grid
const stack = [
  { word: "PYTHON", d: siPython.path, box: [0, 0, 24, 24] },
  { word: "TORCH", d: siPytorch.path, box: [0, 0, 24, 24] },
  { word: "PANDAS", d: siPandas.path, box: [0, 0, 24, 24] },
  { word: "NUMPY", d: siNumpy.path, box: [0, 0, 24, 24] },
  { word: "AWS", d: mdiPath("aws"), box: [1.9, 5.8, 20.3, 12.4] },
  { word: "SHELL", d: siGnubash.path, box: [0, 0, 24, 24] },
];

function stackStrip(c, maxW, wordSize) {
  const gap = wordSize * 0.42, slash = wordSize * 0.3;
  const cap = capH(wordSize);
  const rowH = cap + wordSize * 0.5;
  const top = 18;
  let x = 0, row = 0, right = 0;
  const parts = [];
  stack.forEach(({ word, d, box: [bx, by0, bw, bh] }, i) => {
    // square logos fill the cap height; wide ones are capped by width
    const k = Math.min(cap / bh, (cap * 1.25) / bw);
    const iw = bw * k, ih = bh * k, iconGap = wordSize * 0.24;
    const ww = iw + iconGap + width(word, wordSize);
    const sepW = i ? gap * 2 + slash : 0;
    if (x > 0 && x + sepW + ww > maxW) { x = 0; row++; }
    else if (i) {
      const sx = x + gap, by = top + row * rowH + cap;
      parts.push(`<path d="M${(sx).toFixed(1)} ${by.toFixed(1)}L${(sx + slash).toFixed(1)} ${(by - cap).toFixed(1)}" stroke="${c.silver}" stroke-width="2.5"/>`);
      x += sepW;
    }
    const base = top + row * rowH + cap;
    const iy = base - cap / 2 - ih / 2;
    parts.push(`<path d="${d}" fill="${c.ink}" transform="translate(${(x - bx * k).toFixed(2)} ${(iy - by0 * k).toFixed(2)}) scale(${k.toFixed(4)})"/>`);
    parts.push(`<path d="${outline(word, x + iw + iconGap, base, wordSize)}" fill="${c.ink}"/>`);
    x += ww;
    right = Math.max(right, x);
  });
  const W = Math.ceil(right + 2), H = Math.ceil(top + row * rowH + cap + 34);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Stack: ${stack.map((s) => s.word).join(", ").toLowerCase()}">
${parts.join("\n")}
</svg>
`;
}

// ---------------------------------------------------------------------------

const write = (file, body) => writeFileSync(new URL(`../assets/${file}`, import.meta.url), body);
mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });

for (const [name, c] of Object.entries(themes)) {
  write(`header-${name}.svg`, header(c, layouts.wide));
  write(`header-mobile-${name}.svg`, header(c, layouts.narrow));
  write(`linkedin-${name}.svg`, linkedin(c));
  write(`stack-${name}.svg`, stackStrip(c, Infinity, 34));
  write(`stack-mobile-${name}.svg`, stackStrip(c, 330, 30));
}

console.log("wrote header, linkedin and stack svgs (light, dark, mobile)");
