# Holdfast

**Holdfast is about reading load paths and interrupting a failure sequence.**

[Play on GitHub Pages](https://kevinhegg.github.io/holdfast/) · [Engineering report and solution spoilers](REPORT.md)

The demolition crew has wired the building. The Pips are still inside. Time is frozen until you press the plunger.

1. Read the red timers. Follow each loaded beam down to its support. A cracked post without a wire can still shear under a falling floor. Gold hinges let an arm tip.
2. Tap a tool and a teal mount, or drag from the tray. Most props set automatically. For Spring and Pop, adjust the settings and tap Set. Stack or split Balloons and Bags with two taps. Tie Rope from a deck eye to a high hook. Tap the Pop controls to cycle mode, direction and time.
3. Set a second tool. Tap the prop or its card to edit it. Use × to remove it or Undo to reverse a change. Press **Fire sequence**. The first second plays slowly. Fast-forward and Skip both preserve every step.
4. View the board to inspect cracked shells, then reopen results to retry, copy your score or advance. Retry keeps your props. Levels are freely selectable. Pinch to zoom back out or tap Fit game to fit the board into the visible area.

## Develop

Use Node 22.12+ and npm. Run `npm ci` then `npm run dev`. The Phaser 3 canvas and DOM controls share a portrait 400 × 760 layout with space for taller screens. Vite packages physics, art, fonts and notices into one HTML file.

- `npm test` checks tick traces and reversed placements.
- `npm run verify` exhausts single moves, checks multiple wins per level and searches for a way around SEVER.
- `npm run chains` exhausts two-tool setups on levels 5 and 7. These sweeps can take several minutes.
- Install browsers with `npx playwright install --with-deps firefox webkit`. Run `npm run test:engines` and `npm run test:ui` for cross-engine replay and production UI tests. For pinch tests, install Playwright Chromium or specify CHROME_PATH, then run `npm run test:zoom` after building.
- `npm run build` writes dist/index.html. Copy that file to docs/index.html to update the Pages build. Keep docs/.nojekyll.

Edit levels.js for stages and solutions.js for test inputs. The runtime never imports the solution list.
