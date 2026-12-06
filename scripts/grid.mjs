// Contribution strip in the storm style: every day of the last year is one
// cell, drawn as the digit of that day's count (more than 9 shows as 9+), with weight
// and tone rising with activity. Empty days are a faint dot.
//
// Run in CI:   GITHUB_TOKEN=... node scripts/grid.mjs <login> <outdir>
// Run locally: CONTRIB_JSON=calendar.json node scripts/grid.mjs <login> <outdir>
//   (calendar.json = the GraphQL response below, e.g. saved from `gh api graphql`)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const [login, outdir = "dist"] = process.argv.slice(2);
if (!login) throw new Error("usage: node scripts/grid.mjs <login> <outdir>");

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

async function calendar() {
  let body;
  if (process.env.CONTRIB_JSON) body = JSON.parse(readFileSync(process.env.CONTRIB_JSON, "utf8"));
  else {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login } }),
    });
    if (!res.ok) throw new Error(`GraphQL ${res.status}: ${await res.text()}`);
    body = await res.json();
  }
  if (body.errors) throw new Error(JSON.stringify(body.errors));
  return body.data.user.contributionsCollection.contributionCalendar;
}

const font = opentype.loadSync(fileURLToPath(new URL("./fonts/Anton-Regular.ttf", import.meta.url)));
const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const themes = {
  light: { ink: "#0a0a0a", silver: "#a3a9b1", rain: "#7d848c", mist: "#d0d4d9", label: "#59636e" },
  dark: { ink: "#f0f2f4", silver: "#6e7681", rain: "#a2a9b1", mist: "#30363d", label: "#9198a1" },
};
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

function strip(c, cal, weeksShown) {
  const weeks = cal.weeks.slice(-weeksShown);
  const cell = 15, gap = 0;
  const W = weeks.length * (cell + gap), top = 2, H = top + 7 * cell + 30;
  const glyphs = [..."0123456789+"].map((d) => `<path id="d${d === "+" ? "p" : d}" d="${font.getPath(d, 0, 0, 100).toPathData(1)}"/>`).join("");
  const tone = [null, c.silver, c.rain, c.ink, c.ink];
  const size = [0, 9, 11, 13, 15.5];
  let total = 0;
  const cells = [];
  weeks.forEach((w, x) => {
    w.contributionDays.forEach((d) => {
      const y = new Date(d.date + "T00:00:00Z").getUTCDay();
      const cx = x * (cell + gap) + cell / 2, cy = top + y * cell + cell / 2;
      const lv = LEVEL[d.contributionLevel] ?? 0;
      total += d.contributionCount;
      if (!lv) { cells.push(`<circle cx="${cx}" cy="${cy}" r="1.3" fill="${c.mist}"/>`); return; }
      const s = size[lv], digit = String(Math.min(9, d.contributionCount));
      const gx = cx - s * 0.22, gy = cy + s * 0.36;
      if (d.contributionCount > 9) cells.push(`<use href="#dp" transform="translate(${(gx + s * 0.5).toFixed(1)} ${(gy - s * 0.45).toFixed(1)}) scale(${(s * 0.55 / 100).toFixed(3)})" fill="${tone[lv]}"/>`);
      cells.push(`<use href="#d${digit}" transform="translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${(s / 100).toFixed(3)})" fill="${tone[lv]}"><title>${d.date}: ${d.contributionCount}</title></use>`);
    });
  });
  const months = weeksShown > 30 ? "the last year" : "the last six months";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${total} contributions in ${months}, one digit per day">
<defs>${glyphs}</defs>
${cells.join("\n")}
<text x="0" y="${H - 6}" style="font: 400 13px ${sans}" fill="${c.label}">${total.toLocaleString("en-US")} contributions in ${months}</text>
</svg>
`;
}

const cal = await calendar();
mkdirSync(outdir, { recursive: true });
for (const [name, c] of Object.entries(themes)) {
  writeFileSync(`${outdir}/grid-${name}.svg`, strip(c, cal, 53));
  writeFileSync(`${outdir}/grid-mobile-${name}.svg`, strip(c, cal, 24));
}
console.log(`wrote contribution strips for ${login} to ${outdir}`);
