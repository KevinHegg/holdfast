# Holdfast

[Play Holdfast on GitHub Pages](https://kevinhegg.github.io/holdfast/) · [Playtest report and verified scores](REPORT.md)

Time stops just before the collapse. Choose up to two different props and keep the hatchlings above the hay. The center truss separates two independent groups. You can use both props on the same side, but a perfect rescue needs one on each.

Drag from the tray or select a prop and tap the board. Rotate with the handle, wheel (5°) or buttons (15°). Choose **Place**. Select the prop again to move or remove it. Touch an end to an edge without overlapping it. A green bolt attaches to the material under it, so it can fall with a broken support. An unbolted brace drops.

The Balloon lifts its outlined target. The Jack pushes in the direction of its arrows toward the translucent head after two simulation seconds. The Boulder falls immediately. Cracks and pale spots mark stressed wood. Blue decks slide. The dashed line above the hay marks its future height on rising-hay levels.

Use **Levels** to jump to any puzzle or go back to the current board. After Release, speed up or skip. Use **View board** to examine the final scene and **Show results** to reopen the score, retry or advance.

## Run and test

Open `docs/index.html` directly for the deployed build. To develop with Node 22.12+ and npm, run the following from the repository root.

```sh
npm ci
npm run dev
```

Run the tests separately. Playwright needs its browser binaries and Linux system libraries.

```sh
npm test
npx playwright install firefox webkit
npm run test:engines
npm run test:ui
```

The UI command rebuilds the standalone game. To publish an updated build, run `npm run build`, copy `dist/index.html` to `docs/index.html` and commit it on main. GitHub Pages serves docs. Vite embeds the physics WASM, Phaser, fonts and notices.

## Add a puzzle

Append a stage to `levels.js`. Each stage takes a name, integer seed, left and right part arrays and optional rising-hay parameters. Each side uses local coordinates from x = 0 to 192 and y = 0 to 480, increasing down. The right side shifts 208 px when assembled. Keep the top 75 px clear of standing Pips.

- `board(x,y,w,h,options)` places a rectangle by center. Options include vx in pixels/s, ice, fixed, fragile, latch and sweep. A sweep starts at its delay tick. Latches release at tick 360 in the finale.
- `sockets(width,top)` adds paired stone ledges. `brittle(x,y,width)` puts a breakable floor beneath the Pips. `deck(y,xs,options)` adds a board with Pips. Spread `flock(y,...xs)` to place Pips separately.
- Circles take x, y and r. Use wheel for rollers or rock with drop in ticks for a delayed boulder. For a rising hay line, set stage rise in pixels and delay in ticks.
- Supply a matching lesson in main.js, paired test placements in levels.js and baseline expectations in test.js. Placements use global [type, x, y, clockwise degrees] with an optional zero angle. The replay fixtures are never applied in the game.
