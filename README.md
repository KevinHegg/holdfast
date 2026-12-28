# Holdfast · Edit the implosion

[Play the three-level test](https://kevinhegg.github.io/holdfast/) · [Simulation report with spoilers](REPORT.md)

The charges are wired. The Pips are still inside. Time stays frozen until you press the plunger. What will move first, and what will carry its weight?

- Tap a change and a target in either order. Red charges also appear in the firing strip. Counterweight acts on a whole side of a deck. Cushion acts on a whole landing.
- Tap an edited target again or use its × button to undo it. Choose another change first to replace the edit on a target. You can fire with zero, one or two changes.
- View board dismisses the score. Show results reopens it. Retry keeps the plan. The circular arrow clears it.
- Pinch to zoom or tap Fit game while zoomed. No dragging or rotation is needed.

## Local development

Use Node 22.12+ and npm. Run `npm ci` and `npm run dev`. For a static release run `npm run build` and copy dist/index.html to docs/index.html. Keep docs/.nojekyll. The HTML contains Phaser 3, Rapier 2D deterministic WASM, local fonts, generated artwork and license notices.

- `npm run verify` simulates every legal plan to completion and prints totals and winning plans.
- `npm test` compares all replay traces with the input order reversed.
- `npx playwright install --with-deps firefox webkit chromium` installs the browser test engines.
- `npm run test:engines` compares Firefox and WebKit traces to Node.
- `npm run test:ui` builds and runs touch and mouse tests. After building, `npm run test:zoom` exercises Chromium pinch and Fit game. CHROME_PATH optionally selects a local Chromium executable.

The three diagrams and legal edits live in levels.js. sim.js owns the structural transitions and Rapier world. art.js draws the board and original shell chicks. main.js owns the firing strip, editing, playback and results. The two diagram types use deliberately constrained mechanics. This is a test of reasoning, not a general structural solver.
