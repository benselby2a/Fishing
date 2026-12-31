# Christmas Fish Challenge

First-person lure fishing in winter: bass on the Menai Strait, pollack off Guernsey, pike in Norfolk and mullet in Lymington harbour. For phones and computers, in the browser.

- Play it: https://benselby2a.github.io/Fishing/ (`index.html`, served as it is; there is no build step)
- How it works: `DESIGN.md`
- Checks: `node tests/run.mjs` (only what your changes touch; `all` for everything)
- Before each commit: `node tools/stamp.mjs`, so that phones notice the new version
- The high scores' server, and how to set it up: `server/README.md`

St Martin’s Point is modelled on EU-DEM heights (produced using Copernicus data and information funded by the European Union) and map positions © OpenStreetMap contributors. Lymington harbour is built on the same two: map data © OpenStreetMap contributors, under the Open Database Licence.
