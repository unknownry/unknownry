// Generates assets/header-dark.svg and assets/header-light.svg.
// Run: node scripts/header.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const W = 1200;
const H = 340;

// deterministic noise so the plot never changes between runs
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// the "model": a smooth rising curve across the right half
const x0 = 640, x1 = 1150, yTop = 70, yBot = 270;
const f = (t) => yBot - (yBot - yTop) / (1 + Math.exp(-9 * (t - 0.5)));

const points = Array.from({ length: 64 }, (_, i) => {
  const t = (i + rand() * 0.8) / 64;
  const x = x0 + t * (x1 - x0);
  const y = f(t) + (rand() - 0.5) * 70 * (1 - Math.abs(t - 0.5));
  return { x, y, r: 2 + rand() * 2.2, d: (0.15 + rand() * 1.1).toFixed(2) };
});

const curve = Array.from({ length: 61 }, (_, i) => {
  const t = i / 60;
  return `${i ? "L" : "M"}${(x0 + t * (x1 - x0)).toFixed(1)} ${f(t).toFixed(1)}`;
}).join(" ");

const themes = {
  dark: { fg: "#e6edf3", sub: "#8b949e", faint: "#30363d", dot: "#8b949e", accent: "#5eead4" },
  light: { fg: "#1f2328", sub: "#59636e", faint: "#d1d9e0", dot: "#8c959f", accent: "#0d9488" },
};

const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const mono = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";

function svg(c) {
  const grid = [0, 1, 2, 3, 4]
    .map((i) => `<line x1="${x0}" x2="${x1}" y1="${50 + i * 60}" y2="${50 + i * 60}" />`)
    .join("");
  const dots = points
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" style="animation-delay:${p.d}s" />`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Zakariyae Heddad. Data Science and Cloud Computing, ENSAO. Something's charging.">
<style>
  .name { font: 600 64px ${sans}; fill: ${c.fg}; letter-spacing: -1.5px; }
  .sub { font: 400 21px ${sans}; fill: ${c.sub}; }
  .mono { font: 400 15px ${mono}; fill: ${c.sub}; letter-spacing: 0.5px; }
  .acc { fill: ${c.accent}; }
  .grid line { stroke: ${c.faint}; stroke-width: 1; stroke-dasharray: 2 6; }
  .dots circle { fill: ${c.dot}; opacity: 0; animation: in .6s cubic-bezier(.16,1,.3,1) forwards; }
  .fit { fill: none; stroke: ${c.accent}; stroke-width: 2.5; stroke-linecap: round;
         stroke-dasharray: 900; stroke-dashoffset: 900; animation: draw 1.6s 1.4s cubic-bezier(.65,0,.35,1) forwards; }
  .track { fill: ${c.faint}; }
  .bar { fill: ${c.accent}; transform-origin: 60px 0; transform: scaleX(0); animation: charge 2.6s .6s cubic-bezier(.16,1,.3,1) forwards; }
  .cursor { fill: ${c.accent}; animation: blink 1s steps(1) infinite; }
  .fade { opacity: 0; animation: in .8s cubic-bezier(.16,1,.3,1) forwards; }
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
  <text class="mono" x="60" y="92">~/unknownry</text>
  <text class="name" x="56" y="160">Zakariyae Heddad</text>
  <text class="sub" x="60" y="200">Data Science &amp; Cloud Computing · ENSAO</text>
</g>
<g class="fade" style="animation-delay:.4s">
  <rect class="track" x="60" y="250" width="300" height="3" />
  <rect class="bar" x="60" y="250" width="300" height="3" />
  <text class="mono" x="60" y="284">something's charging<tspan class="acc"> 99%</tspan><tspan class="cursor"> ▍</tspan></text>
</g>
</svg>
`;
}

mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
for (const [name, c] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/header-${name}.svg`, import.meta.url), svg(c));
}
// link buttons, same look as the header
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

for (const [name, c] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/linkedin-${name}.svg`, import.meta.url), button(c, "linkedin"));
}

// tech stack: one row of chips, same look as the buttons
const stack = ["python", "torch", "pandas", "numpy", "aws", "shell"];

function chips(c, labels) {
  const gap = 10;
  let x = 0.5;
  const items = labels.map((label, i) => {
    const w = 28 + label.length * 8.6 + 14;
    const g = `<g class="fade" style="animation-delay:${(i * 0.08).toFixed(2)}s" transform="translate(${x.toFixed(1)} 0.5)">
  <rect class="b" width="${w.toFixed(1)}" height="35" rx="6" />
  <rect class="a" x="14" y="15" width="5" height="5" />
  <text class="t" x="28" y="22.5">${label}</text>
</g>`;
    x += w + gap;
    return g;
  });
  const W = Math.ceil(x - gap + 0.5);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 36" width="${W}" height="36" role="img" aria-label="stack: ${labels.join(", ")}">
<style>
  .b { fill: none; stroke: ${c.faint}; }
  .t { font: 400 14px ${mono}; fill: ${c.fg}; letter-spacing: 0.5px; }
  .a { fill: ${c.accent}; }
  .fade { opacity: 0; animation: in .6s cubic-bezier(.16,1,.3,1) forwards; }
  @keyframes in { to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .fade { animation: none; opacity: 1; } }
</style>
${items.join("\n")}
</svg>
`;
}

for (const [name, c] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/stack-${name}.svg`, import.meta.url), chips(c, stack));
}

console.log("wrote header, linkedin and stack svgs (dark, light)");
