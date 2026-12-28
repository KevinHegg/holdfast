# Holdfast · Read the rig

[Play Holdfast](https://kevinhegg.github.io/holdfast/) · [Playtest report and solutions](REPORT.md)

The charges are wired and the Pips are still inside. Trace the load, choose up to two edits and press the plunger. The first two levels are tutorials. Levels 3–6 need both changes.

- Dashed strokes show travel assuming the rig stays intact. Gold trails show weight. Watch where they join or divide. The wood flexes with the demand on it.
- Tap a part, then a setting. Tap the setting again or its chip to remove it. The grey jack stays idle until you select **Turn jack — 1 change**. The first level has one slot.
- **Details** gives the measurements. After Fire, the result explains what happened. Expand **Loads and timing** to see the arithmetic.
- Retry keeps the plan and counts. Save everyone for a star. Earn another for the first firing and another for using at most one change beyond the available slots. Reopen a completed level from Levels to play again. The best stars stay on this browser.
- View board dismisses results. The last Next button returns to Levels. Pinch normally or use Fit game while zoomed.

## Run and verify

Use Node 22.12+ and npm. Run `npm ci` followed by `npm run dev`. Build with `npm run build`. Copy `dist/index.html` to `docs/index.html` and keep `docs/.nojekyll` for GitHub Pages. The single file includes Phaser, deterministic Rapier 2D WASM, fonts and notices.

- `npm run verify` exhausts all legal plans and checks rescue thresholds, final poses and legacy timing regressions.
- `npm test` compares complete traces in both edit orders.
- Install Playwright Firefox and WebKit for `npm run test:engines` and `npm run test:ui`. Set CHROME_PATH to a Chromium executable to add it to the trace comparison.
- After building, run `node visual-test.js` for the compact touch walkthrough with timings hidden, `node render-test.js` to exercise every plan in canvas, and `npm run test:zoom` for pinch recovery. Run `node fit-test.js` for ten phone sizes and `node audit-test.js` for route changes, the two far dock outcomes, stars, the roof and the jack race. These use Playwright Chromium or CHROME_PATH.

## Project map

- `levels.js` declares level data, part targets, discrete settings, route geometry and valid combinations.
- `sim.js` computes nominal demands for the drawing and separately advances the guided mechanisms and Rapier bodies.
- `feedback.js` explains the cause after Fire and scores stars.
- `art.js` draws the scene and original Pips. `symbols.js` draws the setting pictograms. `main.js` handles Phaser playback, editing, the timeline and results.
- `tests/legacy` contains the previous pivot model with charge immunity removed. It is only used by the verification command.
