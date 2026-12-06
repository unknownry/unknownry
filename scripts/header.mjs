// Generates every SVG in assets/: header, linkedin button and stack chips,
// each in dark and light, plus narrow variants of the header and stack for phones.
// Run: node scripts/header.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const themes = {
  dark: { fg: "#e6edf3", sub: "#8b949e", faint: "#30363d", dot: "#8b949e", accent: "#5eead4", tint: "#5eead414" },
  light: { fg: "#1f2328", sub: "#59636e", faint: "#d1d9e0", dot: "#8c959f", accent: "#0d9488", tint: "#0d948814" },
};

const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const mono = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";
const ease = "cubic-bezier(.16,1,.3,1)";

// Two header layouts. Text sits flush left so it lines up with the README body.
// wide: text left, plot right. narrow: text on top, plot below, sized for a phone column.
const layouts = {
  wide: {
    W: 1200, H: 290,
    plot: { x0: 660, x1: 1196, yTop: 30, yBot: 254 },
    path: { size: 18, y: 44 },
    name: { size: 64, y: 116 },
    sub: { size: 24, y: 160 },
    bar: { y: 210, w: 300 },
    charge: { size: 18, y: 248 },
  },
  narrow: {
    W: 600, H: 470,
    plot: { x0: 4, x1: 596, yTop: 190, yBot: 362 },
    path: { size: 22, y: 34 },
    name: { size: 60, y: 102 },
    sub: { size: 26, y: 146 },
    bar: { y: 404, w: 300 },
    charge: { size: 22, y: 446 },
  },
};

// The "model": a noisy rising curve. Same seed for every layout, so the
// scatter has the same shape everywhere and never changes between runs.
function plot({ x0, x1, yTop, yBot }) {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const f = (t) => yBot - (yBot - yTop) / (1 + Math.exp(-9 * (t - 0.5)));
  const spread = (yBot - yTop) * 0.31;
  const points = Array.from({ length: 64 }, (_, i) => {
    const t = (i + rand() * 0.8) / 64;
    const y = f(t) + (rand() - 0.5) * spread * (1 - Math.abs(t - 0.5));
    return { x: x0 + t * (x1 - x0), y, r: 2 + rand() * 2.2, d: (0.15 + rand() * 1.1).toFixed(2) };
  });
  const curve = Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    return `${i ? "L" : "M"}${(x0 + t * (x1 - x0)).toFixed(1)} ${f(t).toFixed(1)}`;
  }).join(" ");
  const step = (yBot - yTop) / 4;
  const grid = [0, 1, 2, 3, 4]
    .map((i) => `<line x1="${x0}" x2="${x1}" y1="${(yTop + i * step).toFixed(1)}" y2="${(yTop + i * step).toFixed(1)}" />`)
    .join("");
  const dots = points
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" style="animation-delay:${p.d}s" />`)
    .join("");
  return { grid, dots, curve };
}

function header(c, L) {
  const { grid, dots, curve } = plot(L.plot);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.W} ${L.H}" width="${L.W}" height="${L.H}" role="img" aria-label="Zakariyae Heddad. Data Science and Cloud Computing, ENSAO. Something's charging.">
<style>
  .path { font: 400 ${L.path.size}px ${mono}; fill: ${c.sub}; letter-spacing: 0.5px; }
  .name { font: 600 ${L.name.size}px ${sans}; fill: ${c.fg}; letter-spacing: -1.5px; }
  .sub { font: 400 ${L.sub.size}px ${sans}; fill: ${c.sub}; }
  .charge { font: 400 ${L.charge.size}px ${mono}; fill: ${c.sub}; letter-spacing: 0.5px; }
  .acc { fill: ${c.accent}; }
  .grid line { stroke: ${c.faint}; stroke-width: 1; stroke-dasharray: 2 6; }
  .dots circle { fill: ${c.dot}; opacity: 0; animation: in .6s ${ease} forwards; }
  .fit { fill: none; stroke: ${c.accent}; stroke-width: 2.5; stroke-linecap: round;
         stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: draw 1.6s 1.4s cubic-bezier(.65,0,.35,1) forwards; }
  .track { fill: ${c.faint}; }
  .bar { fill: ${c.accent}; transform-box: fill-box; transform-origin: left; transform: scaleX(0); animation: charge 2.6s .6s ${ease} forwards; }
  .cursor { fill: ${c.accent}; animation: blink 1s steps(1) infinite; }
  .fade { opacity: 0; animation: in .8s ${ease} forwards; }
  @keyframes in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes charge { to { transform: scaleX(.99); } }
  @keyframes blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .dots circle, .fade { animation: none; opacity: 1; }
    .fit { animation: none; stroke-dashoffset: 0; }
    .bar { animation: none; transform: scaleX(.99); }
    .cursor { animation: none; }
  }
</style>
<g class="grid">${grid}</g>
<g class="dots">${dots}</g>
<path class="fit" d="${curve}" />
<g class="fade">
  <text class="path" x="2" y="${L.path.y}">~/unknownry</text>
  <text class="name" x="-2" y="${L.name.y}">Zakariyae Heddad</text>
  <text class="sub" x="1" y="${L.sub.y}">Data Science &amp; Cloud Computing · ENSAO</text>
</g>
<g class="fade" style="animation-delay:.4s">
  <rect class="track" x="2" y="${L.bar.y}" width="${L.bar.w}" height="3" />
  <rect class="bar" x="2" y="${L.bar.y}" width="${L.bar.w}" height="3" />
  <text class="charge" x="2" y="${L.charge.y}">something's charging<tspan class="acc"> 99%</tspan><tspan class="cursor"> ▍</tspan></text>
</g>
</svg>
`;
}

// Link button: outlined, the one thing on the page you can click.
function button(c, label) {
  const w = 34 + label.length * 9.6 + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 40" width="${w}" height="40" role="img" aria-label="${label}">
<style>
  .b { fill: none; stroke: ${c.faint}; }
  .t { font: 400 15px ${mono}; fill: ${c.fg}; letter-spacing: 0.5px; }
  .a { fill: ${c.accent}; }
</style>
<rect class="b" x="0.5" y="0.5" width="${w - 1}" height="39" rx="6" />
<rect class="a" x="16" y="17" width="6" height="6" />
<text class="t" x="34" y="25">${label}<tspan class="a"> ↗</tspan></text>
</svg>
`;
}

// Stack chips: tinted, no outline, so they read as tags rather than buttons.
// Chips wrap into rows that fit maxW.
const stack = ["python", "torch", "pandas", "numpy", "aws", "shell"];

function chips(c, labels, maxW) {
  const gap = 8, h = 32;
  let x = 0, y = 0, right = 0;
  const items = labels.map((label, i) => {
    const w = 26 + label.length * 8.6 + 12;
    if (x > 0 && x + w > maxW) { x = 0; y += h + gap; }
    const g = `<g class="fade" style="animation-delay:${(i * 0.08).toFixed(2)}s" transform="translate(${x.toFixed(1)} ${y})">
  <rect class="b" width="${w.toFixed(1)}" height="${h}" rx="6" />
  <rect class="a" x="12" y="13.5" width="5" height="5" />
  <text class="t" x="26" y="20.5">${label}</text>
</g>`;
    right = Math.max(right, x + w);
    x += w + gap;
    return g;
  });
  const W = Math.ceil(right), H = y + h;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="stack: ${labels.join(", ")}">
<style>
  .b { fill: ${c.tint}; }
  .t { font: 400 14px ${mono}; fill: ${c.fg}; letter-spacing: 0.5px; }
  .a { fill: ${c.accent}; }
  .fade { opacity: 0; animation: in .6s ${ease} forwards; }
  @keyframes in { to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .fade { animation: none; opacity: 1; } }
</style>
${items.join("\n")}
</svg>
`;
}

const out = (file, body) => writeFileSync(new URL(`../assets/${file}`, import.meta.url), body);
mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });

for (const [name, c] of Object.entries(themes)) {
  out(`header-${name}.svg`, header(c, layouts.wide));
  out(`header-mobile-${name}.svg`, header(c, layouts.narrow));
  out(`linkedin-${name}.svg`, button(c, "linkedin"));
  out(`stack-${name}.svg`, chips(c, stack, Infinity));
  out(`stack-mobile-${name}.svg`, chips(c, stack, 300));
}

console.log("wrote header, linkedin and stack svgs (dark, light, mobile)");
