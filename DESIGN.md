---
name: unknownry
description: Cloud computing taken literally. A monumental CLOUD breaks into a storm of letters that land as a scatter plot.
colors:
  storm-ink: "#0a0a0a"
  silver-flash: "#a3a9b1"
  rain-gray: "#8e949b"
  fit-gray: "#7d848c"
  mist: "#e6e8eb"
  label-slate: "#59636e"
  paper-ground: "#ffffff"
  grid-dot: "#d0d4d9"
  storm-ink-dark: "#f0f2f4"
  silver-flash-dark: "#7d8590"
  rain-gray-dark: "#6e7681"
  fit-gray-dark: "#a2a9b1"
  mist-dark: "#2a3038"
  label-slate-dark: "#9198a1"
  night-ground: "#0d1117"
  grid-dot-dark: "#30363d"
typography:
  display:
    fontFamily: "Anton (outlined to SVG paths)"
    fontSize: "fitted to width: CLOUD spans 910 of 1200 units (600 of 600 on phones)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
  headline:
    fontFamily: "Anton (outlined to SVG paths)"
    fontSize: "fitted to width: the name spans 600 of 1200 units (596 of 600 on phones)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
  title:
    fontFamily: "Anton (outlined to SVG paths)"
    fontSize: "34px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.16em"
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
rounded:
  none: "0px"
spacing:
  slab-pad: "28px"
  slab-gap: "22px"
  strip-top: "18px"
  grid-cell: "15px"
components:
  linkedin-slab:
    backgroundColor: "{colors.storm-ink}"
    textColor: "{colors.paper-ground}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    height: "64px"
    padding: "0 30px 0 28px"
  linkedin-slab-dark:
    backgroundColor: "{colors.storm-ink-dark}"
    textColor: "{colors.night-ground}"
  stack-word:
    textColor: "{colors.storm-ink}"
    typography: "{typography.title}"
  label-row:
    textColor: "{colors.label-slate}"
    typography: "{typography.label}"
  grid-caption:
    textColor: "{colors.label-slate}"
    typography: "{typography.caption}"
---

# Design System: unknownry

## Overview

**Creative North Star: "The Alphabet Storm"**

The system is one heavy word breaking apart under its own weight. CLOUD stands as a monumental black mass; its lower edge erodes into a rain of small letters that ride a single wind path down and to the right, then land as the 64 points of a scatter plot with a fitted curve through them. Everything else on the page is made from the same matter: the LinkedIn action is a slab of the same ink whose right edge crumbles the same way, the stack is a row of the same condensed words, and the contribution strip draws each day as a digit.

It is a monochrome, print-weight world on paper white, inverted onto GitHub's near-black in dark mode. Density is high where the storm is and empty everywhere else; the page has no boxes, no cards, no ornament that is not a letter. Motion carries the story once on load and then the page is still.

Every surface ships as an SVG image inside GitHub markdown, so the system is shaped by that medium: display type is outlined to paths, labels use the system sans stack, animation is CSS inside the SVG, and scheme and width are chosen by `<picture>` media.

**Key Characteristics:**
- One display face (Anton), always outlined, always uppercase, fitted to a measured width.
- No hue. Ink, three grays and a ground, mirrored for dark mode.
- Letters are the only particles: erosion, rain, scatter points, slab debris and contribution cells are all glyphs.
- A strict tone order for anything in transit: ink at the break, silver mid-fall, rain gray when spent.
- Square edges everywhere; no radius, no shadow, no container.

## Colors

A colourless palette: one ink, a ladder of cool grays, and a ground, defined separately for light and dark.

### Primary
- **Storm Ink** (light `storm-ink`, dark `storm-ink-dark`): CLOUD, the name, the stack words, the LinkedIn slab, landed scatter digits, rain at the moment it breaks from the stroke, and the busiest contribution days.

### Neutral
- **Silver Flash** (`silver-flash` / `silver-flash-dark`): anything mid-transformation. Rain letters in the middle of their fall, the slashes between stack words, first-quartile contribution digits.
- **Rain Gray** (`rain-gray` / `rain-gray-dark`): spent letters at the far end of the fall, and the trailing debris of the LinkedIn slab.
- **Fit Gray** (`fit-gray` / `fit-gray-dark`): the fitted curve only, plus second-quartile contribution digits in the grid.
- **Mist** (`mist` / `mist-dark`): the scatter plot's single axis rule.
- **Grid Dot** (`grid-dot` / `grid-dot-dark`): the dot drawn for an empty day in the contribution strip; a step darker than mist so the 1.3px dot stays visible.
- **Label Slate** (`label-slate` / `label-slate-dark`): system-sans labels and captions; GitHub's own secondary text gray, so labels sit naturally in the page.
- **Paper Ground** (`paper-ground`) / **Night Ground** (`night-ground`): the GitHub page backgrounds; used inside SVGs only as the knock-out colour of type on the slab.

### Named Rules
**The Ink-Silver-Rain Rule.** A letter in transit changes tone in one direction only: ink while it is still part of the word, silver while it falls, rain gray once spent. Rain is layered back to front in that order (rain, then silver, then ink), so the freshest letters sit on top.

**The Fitted Curve Exception.** The curve is the one line that must read at GitHub column scale, so it does not use silver. It takes its own mid-gray, Fit Gray, darker than silver in light mode and lighter than silver in dark mode.

**The No Hue Rule.** Nothing on the profile carries colour. Emphasis comes from weight, size and tone order.

## Typography

**Display Font:** Anton (SIL OFL), converted to outline paths at build time
**Label Font:** the system sans stack (-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif)

**Character:** A single heavy condensed grotesk does all the speaking at monumental size; a plain system sans, small and quiet, carries the facts underneath. The pairing is contrast of scale rather than of style.

### Hierarchy
- **Display** (Anton, fitted to 910 of 1200 units wide; 600 of 600 on phones): CLOUD, the one monumental word. Sized by measuring the word and scaling to the target width, never by a fixed size.
- **Headline** (Anton, fitted to 600 of 1200 units; 596 of 600 on phones): the name, set bottom-left of the header.
- **Title** (Anton, 34px desktop / 30px phone; 30px in the slab): stack words and the LINKEDIN label.
- **Glyph particles** (Anton, 3 to 14px rain; 15 to 22px scatter digits; 9 to 15.5px contribution digits): the storm itself. Drawn once per character into `<defs>` at size 100 and placed with `<use>` plus scale.
- **Label** (system sans 600, 16px desktop / 21px on the 600-wide phone header, letter-spacing 0.16em, uppercase): the single fact row under the name.
- **Caption** (system sans 400, 13px, sentence case): the contribution total under the grid.

### Named Rules
**The Outlined Display Rule.** Display type never ships as live text. SVGs shown through `<img>` cannot load fonts, so every Anton word is converted to paths at build time; only labels and captions use live text, and only in the system stack.

**The Fit-to-Width Rule.** Display and headline words are sized by the width they must fill, measured from the font's advance widths, so they meet the column edges exactly.

## Layout

The header is a fixed-aspect SVG (1200 by 650 units, shown at 100% of the column) with a diagonal composition: CLOUD across the top-left, bleeding slightly off the left edge (x of -8); the storm streams right and down through one wind point (780, 404); the scatter plot occupies the lower right (x 690 to 1188, y 446 to 596); the name sits bottom-left with the label row beneath it.

On phones (`max-width: 600px`) a separate 600 by 720 header stacks the same story vertically: CLOUD full width on top, the plot across the full width beneath it (x 24 to 588), then the name and label at the bottom. The stack strip wraps into rows at 330 units. The contribution strip shows 53 weeks on desktop and 24 on phones.

Below the header the page is a single column in GitHub's own flow: the slab (64px tall), one line of markdown prose, the stack strip, the grid. Spacing between blocks comes from GitHub's paragraph rhythm and `<br>`; nothing is boxed.

The contribution strip is a 15px cell grid with no gap, seven rows, one column per week.

## Elevation & Depth

Flat. There are no shadows and no layered surfaces. The only depth is the rain's back-to-front stacking (spent rain gray behind, silver in the middle, ink in front) and the erosion mask that lets the ground show through CLOUD's lower edge.

### Named Rules
**The Paper Rule.** Depth is ink on paper. If something needs to stand out, it gets heavier or darker, never lifted.

## Shapes

Square and hard-edged throughout: no radius anywhere (`rounded.none`). The LinkedIn slab is a plain rectangle; its arrow is drawn with square line caps. The only irregular silhouettes come from erosion: ragged 4px columns cut into the base of a shape, then small letter-shaped holes, then free letters scattering away. The same erosion appears on CLOUD's lower band and the slab's right edge, and is the system's reusable signature for "this is breaking into data".

The fitted curve is the single round-capped stroke (3 units desktop, 4.5 on phones).

## Components

### LinkedIn Slab
The page's one action, built as a solid block of ink.
- **Shape:** square rectangle, 64px tall, left padding 28px, 22px gap before the arrow, 30px after it.
- **Colour:** Storm Ink fill; LINKEDIN in Anton 30px and a square-capped 3.2px arrow, both knocked out in the ground colour.
- **Edge:** the right 34px erode into ragged rows and letter-shaped holes, then about 40 debris letters drift right, ink near the slab and rain gray further out, fading in opacity.
- **States:** none; it is an image inside a link, so GitHub owns hover and focus.

### Stack Strip
- **Style:** tool names as Anton words in Storm Ink (34px desktop, 30px phone), separated by thin Silver Flash slashes (2.5px stroke, leaning at cap height).
- **Wrapping:** on phones words wrap to new rows at 330 units; a slash never starts or ends a row.

### Contribution Strip
- **Cells:** each day is the digit of its count (above 9 it shows 9 with a small superscript plus), sized and toned by GitHub's quartile: 9px silver, 11px fit gray, 13px ink, 15.5px ink. Empty days are a 1.3px Grid Dot.
- **Caption:** the total, in the caption style, under the grid.
- **Build:** regenerated daily by the workflow onto the `output` branch.

### Storm Header (signature)
- **Erosion:** CLOUD is masked: solid above the lower 24% band, ragged 4px columns into the band, then only small letter shapes survive.
- **Rain:** 1,100 letters (760 on phones) from "DATACLOUD0123456789SCIENCEPYTHONTORCH", each born on a real ink point of CLOUD's strokes and placed along one cubic wind path toward a scatter point; size shrinks and spread widens with distance travelled.
- **Landing:** 64 digits land on a logistic curve as the scatter points; the fitted curve is drawn through them.
- **Motion:** cover columns erode CLOUD's band over 0.9s (staggered 0.2 to 1.2s); each letter flies from its stroke through a midpoint to its place over 1.1 to 2.0s, eased out (`cubic-bezier(.16,1,.3,1)`); landed digits arrive between 1.0 and 1.9s; the curve draws over 1.4s starting at 2.7s, eased in-out (`cubic-bezier(.65,0,.35,1)`). Under reduced motion every element shows its settled state.
- **Determinism:** randomness is seeded, so every build produces the identical storm.

## Do's and Don'ts

### Do:
- **Do** set every display word in Anton, outlined to paths, uppercase, fitted to a measured width.
- **Do** keep the tone order ink, then silver, then rain gray for anything breaking up or in flight.
- **Do** draw the fitted curve in Fit Gray (`#7d848c` light, `#a2a9b1` dark), never silver.
- **Do** make particles out of letters and digits, placed with `<use>` from one glyph set in `<defs>`.
- **Do** ship every image in light and dark, and a phone variant wherever the layout changes, switched by `<picture>` with `prefers-color-scheme` and `max-width: 600px`.
- **Do** give every animation a reduced-motion fallback that shows the settled state.
- **Do** seed all randomness so builds are reproducible.

### Don't:
- **Don't** introduce hue: no accent colour, no tinted gray beyond the cool neutrals listed.
- **Don't** use web fonts or live display text in an SVG; GitHub's `<img>` will not load them.
- **Don't** add badge rows, stats cards or terminal costume.
- **Don't** add radius, shadows, borders or boxed containers.
- **Don't** let silver carry a line that must be read at column scale.
