# בית הספר לקובה: redesign exercise

A personal design exercise: a redesign of the Kubbeh School landing page (rubimichael.co.il) with all of its current content, in the spirit of koffiracha.com. This is not Rubi Michael's official site. The photos and copy belong to the original site and are kept here for practice only.

Running locally:

```
cd kubbeh-school && python3 -m http.server 8765
```

Then open http://localhost:8765

- `PRODUCT.md`: product facts (content, audience, constraints)
- `DESIGN.md`: the design system (colours, type, components, motion)

## The 3D kubbeh

The source is in `src/kubbeh3d.js`. The bundled file the page loads is `kubbeh3d.js` (three.js inside, about 140KB gzipped). To rebuild after a change:

```
npm i -D three@0.187.0 esbuild   # in any folder outside the project
NODE_PATH=<that folder>/node_modules <that folder>/node_modules/.bin/esbuild src/kubbeh3d.js --bundle --minify --format=esm --target=es2020 --outfile=kubbeh3d.js
```
