# Holdfast

A five-level physics puzzle built with Phaser 3.90, Vite and Rapier 2D. Open `dist/index.html` directly or serve it from any static host. The build embeds the code, WASM, fonts and notices. Artwork is drawn from shapes.

## Play

Drag a prop up from the tray, or tap the prop and then tap the scene. The round handle and mouse wheel rotate in 5° steps. The arrow buttons turn 15°. Choose **Place** to confirm. Select a placed prop on the board or tray to move or remove it. Release with zero, one or two different props. Retry clears the board. Copy result shares text through the clipboard.

## Develop and verify

Use Node 22.12+ (tested on Node 24.24) and npm.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm test
npx playwright install firefox webkit
npm run test:engines
npm run test:ui
```

Playwright needs its usual browser libraries on Linux. The UI test rebuilds and plays every solution from the standalone file using WebKit touch taps at 390 × 844 and Firefox mouse drags at 1280 × 924. The physics tests run independently of Phaser.

## Prototype report

**Repeatability.** The simulation starts from a fresh world on each release. The lockfile pins @dimforge/rapier2d-deterministic-compat 0.21.0. The replay inputs are the level definition, integer seed and confirmed prop tuples. A seeded 32-bit linear congruential generator adds a tiny horizontal velocity of at most 0.05 px/s per dynamic body to break perfect symmetry. Structure order is fixed and props are sorted by type before insertion. Coordinates snap to logical pixels and angles to 5° increments. Physics uses a fixed sine table for oriented supports and Jack travel. Pointer gestures and decorative animation may use trigonometry, but their floating-point results never drive the running world.

[Rapier's determinism contract](https://rapier.rs/docs/user_guides/javascript/determinism/) requires identical versions, initialization and step counts. Fourteen scenarios matched across Node 24.24, Firefox 162.0.1 and WebKit 27.2 on one Linux host. The suite compares serialized positions, angles, linear and angular velocities and pin counters for every visible physical body on every tick, plus stop ticks and individual results. It also repeats the Node runs and reverses prop insertion input. This tests three engines, with physical phones and other CPU architectures still untested. A finger landing at a different coordinate can produce a different solution.

**Timing.** 40 logical pixels per meter, downward gravity 16 m/s², 120 fixed steps/s and eight solver iterations. The first real-time second runs at 0.35×. Frame time feeds an accumulator and never changes the step size. After pending actuators finish, 90 consecutive ticks below 0.004 m²/s² squared speed and 0.09 rad/s end the run. The hard cap is 1,440 ticks (12 simulated seconds).

**Scoring.** At the final tick a Pip needs its center above y = 412 and fewer than 36 consecutive ticks pinned. A pin requires simultaneous solver contacts below and above, with vertical normal components over 0.55 in magnitude. The upper contact must be a movable non-Pip piece. This 0.30 s rule ignores grazing hits and allows recovery. A momentary tumble into the hay can resolve into a save. The padded floor starts at y = 454. Each Pip has a 16 px radius and 0.32 restitution.

**Props.** The fixed Plank is 124 × 18 and Beam 198 × 10. The Boulder has radius 22 and six times wood density. Balloon lift sets the nearest movable level body's gravity scale to −0.3. The tether is visual. The Jack's 112 × 18 kinematic head moves 78 px along its local up direction over 0.5 s starting at tick 240, then holds. The painted piston is cosmetic. The finale's moving block starts at tick 360.

**What changed in testing.** A long runway initially let the scaffold roll to safety unaided. Shortening the pier made stopping the wheels matter. The first Jack stroke threw a Pip overboard. Easing the stroke and reducing travel made the rescue more predictable. The first two solutions settle quickly, so try releasing them empty first to see what the brace prevents. The final rescue is the strongest test of timing. The upper brace alone saves four and the Jack alone saves five.

## Author another level

Append an object to `levels` in `levels.js`. Set `name`, integer `seed`, optional `hint` and ordered `parts`. The 400 × 480 field starts at the top left with y increasing downward. Leave the top 75 px for the title. Use center positions. The helpers return plain objects.

- `wood(x,y,w,h,options)` creates a dynamic rectangle. Height defaults to 18. Options include `vx` in px/s and `fixed` for masonry.
- `pier(x,top,w)` builds a permanent support down to y = 470.
- `wheel(x)` creates the scaffold roller. For another size or height use `{x,y,r,wheel:true,vx:140}`.
- Spread `...flock(y,x1,x2,...)` into parts. Put centers 16 px above the supporting surface. Data order sets colors and result order.
- `sweep:true` enables the finale block's preset 300 px horizontal stroke. Start with axis-aligned parts. Every level gets the same five distinct tools including one Jack.

Add a matching solution to `plans` and expected flags in `replay.js` for regression coverage. These fixtures are never applied during gameplay.

## Verified placements (spoilers)

Coordinates are [type, center x, center y, clockwise degrees]. Omitted angles are zero.

| Level | Empty | Rescue | Confirmed props |
| --- | --- | --- | --- |
| Tipping Tower | 4/6 | 6/6 | Plank 270,355 |
| Snapping Bridge | 1/7 | 7/7 | Beam 200,255 |
| Rolling Scaffold | 2/6 | 6/6 | Plank 272,286,90° |
| Collapsing Arch | 6/7 | 7/7 | Plank 145,288,90° and Beam 255,325,90° |
| Just in Time | 2/8 | 8/8 | Plank 167,249 and Jack 258,401 |
