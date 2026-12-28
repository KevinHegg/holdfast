# Holdfast · Simple machines

[Play Holdfast](https://kevinhegg.github.io/holdfast/) · [Engineering report and solutions](REPORT.md)

The charges are wired and the Pips are still inside. Trace the load, choose up to two edits and press the plunger. The first two levels are tutorials. Levels 3–6 need both changes.

- Tap the diagram, a part name or a time on the strip. The inspector compares settings with your other change in place.
- Tap an installed setting again to remove it, or tap its teal chip. Pick a different setting to replace it. A braced pin still gets cut.
- The frozen diagram shows projected loads against limits. The live board shows measured loads as decks land. The results show the sequence with arithmetic.
- Retry keeps the plan. The circular arrow clears it. View board dismisses the results. Pinch normally or use Fit game while zoomed.

## Run and verify

Use Node 22.12+ and npm. Run `npm ci` followed by `npm run dev`. Build with `npm run build`. Copy `dist/index.html` to `docs/index.html` and keep `docs/.nojekyll` for GitHub Pages. The single file includes Phaser, deterministic Rapier 2D WASM, fonts and notices.

- `npm run verify` exhausts all legal plans and checks rescue thresholds, final poses and legacy timing regressions.
- `npm test` compares complete traces in both edit orders.
- Install Playwright Firefox and WebKit for `npm run test:engines` and `npm run test:ui`. Set CHROME_PATH to a Chromium executable to add it to the trace comparison.
- `npm run test:zoom` uses Playwright Chromium or CHROME_PATH against a built copy.

## Project map

- `levels.js` declares level data, part targets, discrete settings, route geometry and valid combinations.
- `sim.js` builds the preview and advances the guided mechanisms and Rapier bodies.
- `art.js` draws the scene and original Pips. `main.js` handles Phaser playback, editing, the timeline and results.
- `tests/legacy` contains the previous pivot model with charge immunity removed. It is only used by the verification command.
