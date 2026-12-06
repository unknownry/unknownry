---
version: 1
slug: "readme-md"
primary_target: "README.md"
related_targets: []
---

# Surface: GitHub profile README

Scope: README.md and every image it shows (header, LinkedIn action, stack, contribution grid), light and dark, desktop column (~830px) and phone column (~360px).
Visitor mode: Persuade. Audience: anyone landing on the profile; the action is LinkedIn.
Constraints: GitHub markdown only; images are SVG via <img> (internal CSS animation only, no web fonts, so display type ships as outlined paths); light/dark and width via <picture> media.

## Direction contract

THESIS: Cloud computing taken literally. The word CLOUD is a monumental black mass that breaks into a storm of letters; the letters fall as data and land as the scatter plot, with a fitted curve through them. Refuses the category default: badge rows, stats cards, terminal costume.

OWN-WORLD: Paper-white ground (GitHub dark: near-black ground, inks inverted). Storm ink #0a0a0a, silver flash #c0c5cc for anything mid-transformation, rain gray #8e949b for spent letters, mist #e6e8eb. One monumental heavy condensed grotesk (Anton, outlined) for words; small tracked caps in a plain sans for labels. No colour. The fitted curve uses its own mid-gray (#7d848c light, #a2a9b1 dark) instead of silver, because silver drops below a readable contrast against the ground at GitHub column scale.

STORY: The visitor sees CLOUD dissolve into falling letters that settle into a fitted curve, reads the name, learns "data science & cloud computing, ENSAO", and taps LinkedIn.

FIRST VIEWPORT: CLOUD across the top-left at full column scale; its lower edge disintegrates into letter rain streaming right and down; the rain lands lower-right as the 64-point scatter plot (letters as points) with a fitted curve in its own mid-gray; ZAKARIYAE HEDDAD set large bottom-left; tiny tracked label row beneath. LinkedIn is the black slab directly below the header, its right edge dissolving.

FORM: alphabet storm (catalog challenger dream-surreal-impossible-worlds-alphabet-storm, chosen from the bolder re-roll round 3). seed:16cacc5f7117dce4. Signature interaction: on load the letters fall out of CLOUD and settle into the scatter, then the curve draws through them; reduced motion shows the settled state.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
