# Satya Bonda — portfolio

Static site, no build step. Published with GitHub Pages at https://git-bonda108.github.io/

- `index.html` — home. Styles: `v9.css` (base), then `v11.css` (console, fleets, storyboard, grains, skill map, print). Motion: `motion.js`.
- `flick.html`, `compass.html`, `auditor.html`, `quote-intelligence.html`, `dragonfruit.html`, `resume.html` — case studies and résumé. They share `styles.css` and `script.js`.
- `assets/` — résumé and one-page summary PDFs, Open Graph image, favicon; `assets/explainers/` — rendered one-minute explainers
- `explainers/` — the explainer engine, storyboards and renderer (see its README)

Typography: Geist and Geist Mono from Google Fonts, loaded without holding up the first paint; system fonts until they arrive.

Every word in a drawing is HTML or SVG text, and a canvas only ever draws lines and dots, so text stays sharp at any zoom.
Drawings stop when they are off screen or paused. With reduced motion set, each one shows a single key moment instead.

After changing `styles.css`, `v11.css`, `script.js` or `motion.js`, raise the `?v=` number in the pages that load it.

© Satya Bonda. All rights reserved. This repository is public so that GitHub Pages can serve it; no license to reuse the text, drawings or code is given.
