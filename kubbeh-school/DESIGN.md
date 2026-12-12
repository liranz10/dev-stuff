# Design: בית הספר לקובה, "Grandma Jamila's notebook"

The page is one object: Grandma Jamila's recipe notebook, which Rubi took and corrected. Her ballpoint "by eye" handwriting meets his precise red pen. That is the product's promise: from "by eye" to an exact recipe. Replaces the "three soups" direction, which the user rejected as generic AI-looking. Never return to saturated colour fields, giant condensed type, pills or marquees.

## Material and colour

| Token | Hex | Role |
|---|---|---|
| `--cover` | #1F3A93 | Notebook cover: page background, back cover (footer) |
| `--paper` | #FDFDFB | The page (white, not cream) |
| `--grid` | #CFE0F2 | 28px grid squares (`--line`) |
| `--margin-line` | #EE7F78 | Red margin line on the right (RTL) |
| `--ink` | #2B3FA0 | Ballpoint blue: headings, handwritten notes, times |
| `--red` | #D3242C | Rubi's red pen: underlines, circles, strikes, corrections |
| `--type` | #1E2233 | Typed text |
| `--hl` | #FFF06A | Highlighter, sticker buttons |
| `--pink` / `--green` / `--blue` | #FF9EC0 / #A6E58A / #9FD3FF | Sticky-note tabs only |
| `--tape` | rgb(236 222 178 / .78) | Masking tape on photos |

## Type: two voices

- **Jamila's hand / headings**: Playpen Sans Hebrew (300–800, Hebrew cursive), `.hand` class, always ballpoint blue (red only for corrections).
- **Rubi's typed text**: Miriam Libre (400–700). Body is 1.0625rem with line-height 28px, sitting on the grid.
- No other faces.

## Components

- **Sheet**: the page itself. Grid background, margin line, page-stack shadow, spiral wire along the top.
- **Sticker**: a primary button. A yellow sticker tilted -2° with a curled corner; it straightens and lifts on hover. Text in Miriam Libre bold.
- **Pencil link**: handwriting with a wavy underline.
- **Photo**: a white print border with masking tape on top, tilted via `--r`.
- **Label**: the notebook name label (שם / מקצוע). **Stamp**: a red double ring ("כשר").
- **Ink strokes** (`.draw`): hand-drawn underlines, circles, strikes and arrows as SVG with `pathLength=1`. No `vector-effect` (it breaks drawing in Chrome).
- **Tabs**: sticky notes sticking out of the left edge of the page (≥1180px). On mobile a register sticker appears instead, only after scrolling past the hero buttons.
- **Table of contents**: lessons as notebook lines with a small taped photo, typed title, dotted leader and handwritten time.
- **Highlight**: an uneven highlighter stroke behind text (`.hl`, `.hl-swipe`).

## The hero: a 3D kubbeh at the centre

- At the centre of the first screen sits a 3D kubbeh lying on the notebook page, with a soft shadow on the grid. It spins with drag (with momentum) and with the arrow keys, turns idly and turns a little with scroll.
- Three types, switched with buttons below it: **נבולסיה** (a brown fried torpedo with a bulgur crust), **סלק אדום** (a glossy burgundy ball), **חמוסטה** (light semolina, slightly flattened, with a seam). The switch morphs shape, colour and texture in 0.85s with a small "puff". The caption shows the matching lesson and its length.
- Built with three.js: one sphere geometry, three precomputed bodies, noise-based vertex colours and a bump map of grains. Without WebGL, the cover photo is shown instead.

## Motion

- Signature: **the red-pen correction** in the recipe book section. A strike through "כמה שצריך / לפי העין / קצת" draws in, then the exact amount is written in red, line after line. The amounts are illustrative and labelled as such.
- As each section arrives, its ink draws in (underlines, circles, strikes) and the highlighter sweeps.
- Without JS or with `prefers-reduced-motion`, everything is shown finished.

## Layout

- The sheet is up to 1000px wide on a cover background. The margin line sits 2.2–5.5rem from the right; content starts after it.
- Vertical rhythm is in multiples of `--line` (28px). Section padding is 3 lines.
- Two-column splits from 820px.
