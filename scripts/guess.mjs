// Generates guess/: a "think of a number" game the README plays against the
// visitor. A README cannot run code, so every state of the binary search is
// its own pre-built page, and Higher / Lower / Yes are links between pages.
//
//   guess/<lo>-<hi>.md   still possible: lo..hi, asking about the midpoint
//   guess/got-<n>.md     found n
//   guess/svg/*.svg      one picture per page, plus the buttons
//
// Each SVG carries both themes through prefers-color-scheme, the same signal
// the README's <picture> elements switch on, so one file serves both.
//
// Run: npm run build
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { capH, width, outline, themes, sans, rng } from "./type.mjs";

const LO = 1, HI = 100;
const MAX = Math.ceil(Math.log2(HI - LO + 1)); // 7
const W = 688;

// ---------------------------------------------------------------------------
// theme: classes instead of colours, switched by one media query

const rules = (c) => `.k{fill:${c.ink}}.s{fill:${c.silver}}.m{fill:${c.mist}}.g{fill:${c.ground}}.r{fill:${c.rain}}
.sk{stroke:${c.silver}}.kk{stroke:${c.ink}}.gk{stroke:${c.ground}}.lab{fill:${c.label}}`;
const style = (extra = "") => `<style>
${rules(themes.light)}
@media (prefers-color-scheme: dark) {
${rules(themes.dark)}
}
.lab { font: 600 13px ${sans}; letter-spacing: 2px; }
${extra}
</style>`;

const svg = (w, h, label, body, extra) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">
${style(extra)}
${body}
</svg>
`;

// a chevron pointing up (higher) or down (lower), sitting on a baseline
function chevron(x, base, h, up, cls = "sk", sw = 2.5) {
  const w = h * 0.9, top = base - h;
  return up
    ? `<path class="${cls}" d="M${x.toFixed(1)} ${(base - h * 0.25).toFixed(1)}L${(x + w / 2).toFixed(1)} ${(top + h * 0.2).toFixed(1)}L${(x + w).toFixed(1)} ${(base - h * 0.25).toFixed(1)}" fill="none" stroke-width="${sw}" stroke-linecap="square"/>`
    : `<path class="${cls}" d="M${x.toFixed(1)} ${(top + h * 0.25).toFixed(1)}L${(x + w / 2).toFixed(1)} ${(base - h * 0.2).toFixed(1)}L${(x + w).toFixed(1)} ${(top + h * 0.25).toFixed(1)}" fill="none" stroke-width="${sw}" stroke-linecap="square"/>`;
}

// ---------------------------------------------------------------------------
// the search tree

const mid = (lo, hi) => Math.floor((lo + hi) / 2);
const nodes = []; // { lo, hi, g, depth, path: [{ g, up }] }
(function walk(lo, hi, depth, path) {
  if (lo > hi) return;
  const g = mid(lo, hi);
  nodes.push({ lo, hi, g, depth, path });
  walk(lo, g - 1, depth + 1, [...path, { g, up: false }]);
  walk(g + 1, hi, depth + 1, [...path, { g, up: true }]);
})(LO, HI, 1, []);

const page = (lo, hi) => `${lo}-${hi}`;

// ---------------------------------------------------------------------------
// pictures

const BIG = 76;
const bigBase = 30 + capH(BIG);

// the answers so far: 50 ↓ 25 ↑ ... in silver, optionally ending on a number in ink
function trail(path, base, last) {
  const size = 24, ch = capH(size), parts = [];
  let x = 0;
  for (const { g, up } of path) {
    parts.push(`<path class="s" d="${outline(String(g), x, base, size)}"/>`);
    x += width(String(g), size) + 7;
    parts.push(chevron(x, base, ch, up));
    x += ch * 0.9 + 16;
  }
  if (last != null) parts.push(`<path class="k" d="${outline(String(last), x, base, size)}"/>`);
  return parts.join("\n");
}

// the number line: every number from LO to HI, the ones still possible in ink
function bar(lo, hi, g, y) {
  const cell = W / (HI - LO + 1);
  const x = (n) => (n - LO) * cell;
  const parts = [
    `<rect class="m" x="0" y="${y}" width="${W}" height="12"/>`,
    `<rect class="k" x="${x(lo).toFixed(1)}" y="${y}" width="${((hi - lo + 1) * cell).toFixed(1)}" height="12"/>`,
  ];
  if (g != null) {
    const cx = Math.min(Math.max(x(g) + cell / 2, 6), W - 6);
    parts.push(`<path class="k" d="M${(cx - 6).toFixed(1)} ${y - 12}H${(cx + 6).toFixed(1)}L${cx.toFixed(1)} ${y - 3}Z"/>`);
  }
  const left = hi - lo + 1;
  const note = left === 1 ? `ONLY ${lo}` : lo === LO && hi === HI ? `${left} POSSIBLE` : `${lo}–${hi} · ${left} LEFT`;
  const nx = Math.min(Math.max(x(lo) + ((hi - lo + 1) * cell) / 2, 90), W - 90);
  parts.push(
    `<text class="lab" x="0" y="${y + 32}">${LO}</text>`,
    `<text class="lab" x="${W}" y="${y + 32}" text-anchor="end">${HI}</text>`,
    `<text class="lab" x="${nx.toFixed(1)}" y="${y + 32}" text-anchor="middle">${note}</text>`,
  );
  return parts.join("\n");
}

function question({ lo, hi, g, depth, path }) {
  const only = lo === hi;
  const head = only ? `IT'S ${g}.` : `IS IT ${g}?`;
  const lab = only ? `QUESTION ${depth} · ONLY ONE LEFT` : `QUESTION ${depth} OF AT MOST ${MAX}`;
  const trailBase = bigBase + 26 + capH(24);
  const body = [
    `<text class="lab" x="0" y="14">${lab}</text>`,
    `<path class="k" d="${outline(head, -2, bigBase, BIG)}"/>`,
    path.length ? trail(path, trailBase) : `<text class="lab" x="0" y="${trailBase.toFixed(1)}">EVERY ANSWER CUTS WHAT'S LEFT IN HALF</text>`,
    bar(lo, hi, g, Math.round(trailBase + 34)),
  ].join("\n");
  const H = Math.ceil(trailBase + 34 + 40);
  return svg(W, H, `Question ${depth}: ${only ? `it's ${g}` : `is it ${g}?`} Still possible: ${lo} to ${hi}.`, body);
}

function found({ g, depth, path }) {
  const trailBase = bigBase + 26 + capH(24);
  const body = [
    `<text class="lab" x="0" y="14">FOUND IN ${depth} QUESTION${depth > 1 ? "S" : ""} · LOG₂ 100 = 6.64</text>`,
    `<path class="k" d="${outline(`IT'S ${g}.`, -2, bigBase, BIG)}"/>`,
    trail(path, trailBase, g),
    bar(g, g, null, Math.round(trailBase + 34)),
  ].join("\n");
  const H = Math.ceil(trailBase + 34 + 40);
  return svg(W, H, `Found it: ${g}, in ${depth} questions.`, body);
}

function teaser() {
  const l1 = "THINK OF A NUMBER FROM 1 TO 100.";
  const l2 = `I'LL FIND IT IN ${MAX} QUESTIONS.`;
  const size = Math.min(56, (W / width(l1, 100)) * 100, (W / width(l2, 100)) * 100);
  const b1 = 30 + capH(size), b2 = b1 + capH(size) + 14;
  const body = [
    `<text class="lab" x="0" y="14">A SMALL GAME · BINARY SEARCH</text>`,
    `<path class="k" d="${outline(l1, -1, b1, size)}"/>`,
    `<path class="s" d="${outline(l2, -1, b2, size)}"/>`,
    bar(LO, HI, null, Math.round(b2 + 30)),
  ].join("\n");
  return svg(W, Math.ceil(b2 + 30 + 40), `Think of a number from 1 to 100. I'll find it in ${MAX} questions.`, body);
}

// ---------------------------------------------------------------------------
// buttons: the answer that ends a step is a solid slab whose right edge breaks
// up like the LinkedIn action; the two directions are outlined.

const DIGITS = "0123456789";
const digitDefs = () => [...DIGITS].map((ch) => `<path id="d${ch}" d="${outline(ch, 0, 0, 100)}"/>`).join("");
const digit = (ch, x, y, size, extra = "") =>
  `<use href="#d${ch}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size / 100).toFixed(3)})"${extra}/>`;

function solid(text, seed, arrow) {
  const rand = rng(seed);
  const h = 56, size = 26;
  const tw = width(text, size);
  const solidW = 24 + tw + (arrow ? 18 + 18 : 0) + 26;
  const band = 30;
  const ty = h / 2 + capH(size) / 2;
  const rows = [], crumbs = [], debris = [];
  for (let y = 0; y < h; y += 4) {
    rows.push(`<rect x="${solidW - 1}" y="${y}" width="${(1 + rand() ** 1.6 * band * 0.8).toFixed(1)}" height="4.4" fill="#fff"/>`);
  }
  for (let i = 0; i < 60; i++) {
    const s = 6 + rand() * 6;
    crumbs.push(digit(DIGITS[Math.floor(rand() * 10)], solidW + rand() * band, rand() * h + s * 0.35, s, ` fill="#fff"`));
  }
  for (let i = 0; i < 30; i++) {
    const t = rand() ** 1.2;
    const s = rand() < 0.4 ? 3 + rand() * 3 : 10 - t * 5;
    const spread = (h - 12) * (1 - t * 0.5);
    debris.push(digit(DIGITS[Math.floor(rand() * 10)], solidW + band - 4 + t * 56, h / 2 + s * 0.36 + (rand() - 0.5) * spread, s,
      ` class="${t < 0.4 ? "k" : "r"}" opacity="${(1 - t * 0.6).toFixed(2)}"`));
  }
  const ax = 24 + tw + 18, ay = h / 2;
  const w = Math.ceil(solidW + band + 58);
  const body = `<defs>${digitDefs()}
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
<rect width="${w}" height="${h}" fill="#000"/>
<rect width="${solidW}" height="${h}" fill="#fff"/>
${rows.join("")}
${crumbs.join("")}
</mask></defs>
<rect class="k" width="${solidW + band}" height="${h}" mask="url(#m)"/>
<path class="g" d="${outline(text, 24, ty, size)}"/>
${arrow ? `<path class="gk" d="M${ax} ${ay}H${ax + 17}M${ax + 9} ${ay - 8}L${ax + 17} ${ay}L${ax + 9} ${ay + 8}" fill="none" stroke-width="3" stroke-linecap="square"/>` : ""}
${debris.join("")}`;
  return svg(w, h, text, body);
}

function outlined(text, up) {
  const h = 56, size = 26;
  const tw = width(text, size), ch = capH(size) * 0.62;
  const w = Math.ceil(20 + ch * 0.9 + 12 + tw + 24);
  const ty = h / 2 + capH(size) / 2;
  const body = `<rect class="kk" x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" fill="none" stroke-width="3"/>
${chevron(20, h / 2 + ch / 2, ch, up, "kk", 3.2)}
<path class="k" d="${outline(text, 20 + ch * 0.9 + 12, ty, size)}"/>`;
  return svg(w, h, text, body);
}

// ---------------------------------------------------------------------------
// pages

const button = (href, file, alt) => `<a href="${href}"><img src="svg/${file}.svg" alt="${alt}" height="56"></a>`;
const foot = `<sub>Binary search: each answer cuts the possible numbers in half, so ${HI} of them need at most ⌈log₂ ${HI}⌉ = ${MAX} questions. · <a href="../README.md">back to the profile</a></sub>`;

function questionPage(n) {
  const { lo, hi, g, depth } = n;
  const alt = lo === hi ? `Question ${depth}: it has to be ${g}.` : `Question ${depth}: is it ${g}? Still possible: ${lo} to ${hi}.`;
  const buttons = [
    g < hi && button(`${page(g + 1, hi)}.md`, "higher", "Higher"),
    g > lo && button(`${page(lo, g - 1)}.md`, "lower", "Lower"),
    button(`got-${g}.md`, "yes", "Yes"),
  ].filter(Boolean).join("\n");
  return `<img src="svg/${page(lo, hi)}.svg" alt="${alt}" width="100%">

${buttons}

${foot}
`;
}

function foundPage({ g, depth }) {
  return `<img src="svg/got-${g}.svg" alt="Found it: ${g}, in ${depth} questions." width="100%">

${button(`${page(LO, HI)}.md`, "again", "Play again")}

${foot}
`;
}

// ---------------------------------------------------------------------------

const root = new URL("../guess/", import.meta.url);
rmSync(root, { recursive: true, force: true });
mkdirSync(new URL("svg/", root), { recursive: true });
const put = (file, body) => writeFileSync(new URL(file, root), body);

for (const n of nodes) {
  put(`${page(n.lo, n.hi)}.md`, questionPage(n));
  put(`svg/${page(n.lo, n.hi)}.svg`, question(n));
  put(`got-${n.g}.md`, foundPage(n));
  put(`svg/got-${n.g}.svg`, found(n));
}
put("svg/teaser.svg", teaser());
put("svg/start.svg", solid("START", 5, true));
put("svg/yes.svg", solid("YES", 9, false));
put("svg/again.svg", solid("PLAY AGAIN", 13, true));
put("svg/higher.svg", outlined("HIGHER", true));
put("svg/lower.svg", outlined("LOWER", false));

const deepest = Math.max(...nodes.map((n) => n.depth));
if (nodes.length !== HI - LO + 1 || deepest !== MAX) throw new Error(`tree has ${nodes.length} nodes, depth ${deepest}`);
console.log(`wrote guess/: ${nodes.length} questions, ${nodes.length} endings, at most ${deepest} questions`);
