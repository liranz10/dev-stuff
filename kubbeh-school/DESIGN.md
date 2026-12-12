# Design: בית הספר לקובה, "Three soups"

The page is a pot of kubbeh soups. Each chapter is a field of one soup's colour, joined to the previous one by a liquid wave edge, and it "pours" in (fills from below) as it enters the viewport. The energy references koffiracha.com (giant condensed type, moving ribbons, total colour commitment). The world, palette and content belong to kubbeh.

## Colour (Drenched: each soup owns a whole region)

| Token | Hex | Soup | Text on it |
|---|---|---|---|
| `--beet` | #7E0F33 | Red beet kubbeh (hero, price) | `--semolina`, highlight `--hamusta` |
| `--pumpkin` | #F06A1D | Orange/pumpkin kubbeh (about, footer) | `--broth`, large accents `--beet` |
| `--mint` | #8FC15C | Mint and garlic kubbeh (school) | `--broth`, accent `--beet` |
| `--hamusta` | #F5C92B | Hamusta (course, ribbon) | `--broth` |
| `--broth` | #1C0A0E | Dark broth (FAQ, bar, buttons) | `--semolina`, highlight `--hamusta` |
| `--semolina` | #F7E6BE | Kubbeh dough | Text on beet and broth only, never a background field |

Rule: never put `--semolina` text on pumpkin, mint or hamusta.

## Type

- Display: **Karantina 700** (Hebrew, condensed), self-hosted in `assets/fonts`. Line-height 0.74–0.9. The giant words ("קובה", "985") run 19–44vw.
- Body: **Assistant** (variable 200–800), 1.06–1.22rem, line-height 1.6, measure ≤ 62ch.
- Labels and buttons use Karantina. Numerals are tabular.

## Components

- **Pill**: fully rounded, Karantina, variants `hamusta` (primary on beet), `ink` (primary on light soups), `semolina` (bar), `line`. On hover it lifts 3px and tilts -1.5°.
- **Bar**: a floating broth-black pill fixed at the top, readable over every soup. It holds the wordmark, nav (≥900px) and a register pill with the price.
- **Ribbon**: a hamusta strip with 3px broth borders, tilted -1.6°, carrying kubbeh names with beet dots between them. Loops every 38s.
- **Bowl**: a curriculum group card in its own soup colour, with a deep rounded bottom (`border-radius: 32px 32px 46% 46% / 32px 32px 90px 90px`).
- **Lesson disc**: the lesson photo in a circle with a 4px rim; on hover it rotates -10°.
- **Sticker**: a rotated circular badge ("כשר", "מתנה").
- **FAQ**: native `details`. The plus button is drawn with gradients and rotates 135° when open.

## Motion

- Signature: **the pour**. A section waits in the previous soup's colour, then its own colour rises from below (0.9s, ease-out-expo), its wave edge appears and its content fades up. It only runs with JS; without JS or with reduced motion everything is shown poured.
- Wave edges slosh sideways (7s loop). Follower counters count up once.
- `prefers-reduced-motion` turns off every animation and transition.

## Layout

- `.wrap` = min(1240px, 100% − 2×gutter). Section padding is `--space` (4.5–9rem).
- Mobile first. Two-column splits from 900px. Lesson grid: 2 columns, 3 from 640px, 4 from 1000px.
