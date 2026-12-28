# Holdfast · Visual intuition

[Play Holdfast](https://kevinhegg.github.io/holdfast/) · [Playtest report and solutions](REPORT.md)

The charges are wired and the Pips are still inside. Trace the load, choose up to two edits and press the plunger. The first two levels are tutorials. Levels 3–6 need both changes.

- Follow the moving glow. Thick trails carry more weight. Amber wood bends and holds. A red pulse and a split mark warn of a break.
- Tap the picture or a part button. Try a setting and watch the ghost move. Tap the selected setting again or its teal chip to undo. The grey jack stays idle until you choose **Turn jack (1 change)**.
- **Details** opens the arithmetic. **What happened?** in the results expands the event log. A braced pin still gets cut.
- Retry keeps your plan. View board dismisses the results. The last Next button returns to level select. Checkmarks for full rescues stay in this browser. Pinch normally or use Fit game while zoomed.

## Run and verify

Use Node 22.12+ and npm. Run `npm ci` followed by `npm run dev`. Build with `npm run build`. Copy `dist/index.html` to `docs/index.html` and keep `docs/.nojekyll` for GitHub Pages. The single file includes Phaser, deterministic Rapier 2D WASM, fonts and notices.

- `npm run verify` exhausts all legal plans and checks rescue thresholds, final poses and legacy timing regressions.
- `npm test` compares complete traces in both edit orders.
- Install Playwright Firefox and WebKit for `npm run test:engines` and `npm run test:ui`. Set CHROME_PATH to a Chromium executable to add it to the trace comparison.
- After building, run `node visual-test.js` for the compact touch walkthrough with timings hidden, `node render-test.js` to exercise every plan in canvas, and `npm run test:zoom` for pinch recovery. These use Playwright Chromium or CHROME_PATH.

## Project map

- `levels.js` declares level data, part targets, discrete settings, route geometry and valid combinations.
- `sim.js` builds the preview and advances the guided mechanisms and Rapier bodies.
- `art.js` draws the scene and original Pips. `symbols.js` draws the setting pictograms. `main.js` handles Phaser playback, editing, the timeline and results.
- `tests/legacy` contains the previous pivot model with charge immunity removed. It is only used by the verification command.
