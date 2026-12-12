# Kubbeh School: design system ("Kurdish rug")

Personal design exercise. Not Rubi Michael's official site.

## Idea
The page is a woven Kurdish kilim, tied to Rubi's Kurdish home in Kastel and his grandmother Jamila. The real 3D kubbeh (three.js) sits on a stepped medallion at the center of the rug. You can rotate it and switch between nablusia, beet and hamusta.

## Palette (from the kilim)
| Token | Hex | Role |
|---|---|---|
| madder | #A3262E | rug field, main background |
| madder-deep | #7E1B22 | tiles on the field |
| indigo | #1F2A5C | course, recipe demo, outer field |
| saffron | #F7C86A | accents, CTA, numbers (4.6:1 on madder) |
| wool | #EFE3C8 | light panels, text on dark |
| umber | #2B1A12 | borders, header, footer |
| accent | per kind | medallion rings: saffron / #F07AA0 / #B9C653 |

## Type
- Display: Frank Ruhl Libre 900 (headings, numbers, buttons, and the ₪ sign, because Miriam's is broken).
- Body: Miriam Libre 400/700.

## Signature elements
- **Loom:** the medallion is an inline SVG of 33 rows that weaves in bottom-up on load. Its accent rings change colour with the kubbeh kind.
- **Weaving reveal:** `.weave` elements open bottom-up with `clip-path` in 9 steps.
- **Woven bands** separate sections, with fringes at both ends of the rug.
- **Stepped kilim buttons:** hexagonal clip-path.
- **Diamond frames** for the photos (teaser, lessons).
- **Thread:** the scroll-progress line at the top.
- **"Rotate in 3D":** the course lessons that have a model (beet, nablusia, hamusta) jump to the hero and switch the kubbeh.
- **Price tag:** sewn on, with a dashed stitch.

## Files
- `index.html`, `styles.css`, `patterns.css` (generated SVG data URIs), `main.js`, `kubbeh3d.js` (bundle of `src/kubbeh3d.js`).
- `options/`: the three directions that were compared (star, rug, kitchen).
