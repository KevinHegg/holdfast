# Holdfast v3.1 · Rescue engineering

**Holdfast is about reading load paths and interrupting a failure sequence.**

The biggest change is placement. Each tool fits specific structural mounts. You can still drag, but the simulation receives exact mount IDs. A catch belongs to a receiving floor, a rope to a beam and a hook, a counterweight to an end. Aiming in empty sky creates nothing. This trades freeform building for a legible puzzle and makes an exhaustive search of legal single moves possible.

## Touch and editing

A live playthrough exposed a missed tap on the balloon itself. Visible equipment and its mounts now both open editing. The × buttons remove one prop, Undo reverses a change, and Retry restores the last layout. Simple placements commit on pointer release. Spring and Pop wait for confirmation. A second touch cancels the drag before the browser takes over the pinch.

Native pinch zoom stays available on the canvas. Fit game uses the visible viewport to recenter and scale the board while zoomed. It leaves browser zoom intact. A Chromium mobile emulation test pinched from 1× to 5×, fitted the board and pinched back to 1×. Real iPhone Safari remains untested.

## Rescue checks · spoilers

Each score counts intact Pips. Empty and single runs use the same simulation as play, with the two-tool launch requirement bypassed for testing. Best single is the maximum over **1,156** moves including both Pop modes, all timers, directions, hooks, splits and stacks. The last column lists distinct winning pairs. [Exact placements](solutions.js) use zero-based indices.

| Level | Empty | Best single | Singles tried | Lazy pair | Full score | Winning pairs |
|---|---:|---|---:|---|---:|---|
| 1 Soft Landing | 0/5 | 3 Airbag | 160 | N/A | 5/5 | Airbag + Damper, Rope + Airbag |
| 2 Long Lever | 0/5 | 3 Bags | 82 | N/A | 5/5 | Bags + Rope, Balloons + Bags |
| 3 Aftershock | 0/7 | 4 Spring | 164 | N/A | 7/7 | Spring + Damper, Rope + Spring |
| 4 Cut Loose | 0/5 | 3 Rope | 107 | N/A | 5/5 | SEVER + Rope, SEVER + Bags |
| 5 Double Drop | 0/7 | 5 Airbag | 106 | N/A | 7/7 | Rope + Airbag, Rope + Damper, Damper + Airbag |
| 6 Backswing | 1/7 | 6 Bags | 160 | N/A | 7/7 | SEVER + Bags, Bags + Damper |
| 7 Last Resort | 0/8 | 6 Balloons | 217 | N/A | 8/8 | Balloons + SHOVE, Balloons + Spring |
| 8 The Last Pin | 0/7 | 5 Balloons | 160 | N/A | 7/7 | SEVER + Balloons, SEVER + Bags |

No hand contains a plank, board or two surfaces. Even counting the Airbag and Spring as surfaces, every hand contains at most one. N/A means there are zero legal lazy pairs. The test checks this directly.

### Does order actually matter?

- **Cut Loose** has a striped 12-unit weight. All 2,280 legal two-tool setups without SEVER failed. Cutting the weight lets the short side settle against its catch.
- **Double Drop** loses the first support at tick 60. Without intervention the next post shears at 121, well before its scheduled tick 252, and the unwired base goes at 150. The rope and lower Airbag preserve the base. Of 2,563 setups, 22 saved everyone.
- **Backswing** with split Bags saved seven when the opposite pin was cut at 0.75 s, five at 1.75 s. Once the original 1.6 s charge has fired, steering comes too late. The paired notch gives a 0.55 rad/s initial lean toward the first cut.
- **Last Resort** had 21 full saves in 13,862 setups. With split Balloons the upward Pop saved eight at 0.75 s and six at 1.25 s. Across both chain levels no full save allowed an unwired foundation to shear. Searches stop a losing trial once any shell is permanently cracked.
- **The Last Pin** fires two supports at 0.45 and 0.50 s. The winning ballast cuts use the earliest 0.25 s setting. Splitting a second tool is essential to the two documented solutions.

These counts measure the size of the solution space, not human difficulty. Timer, aim and direction variants can produce identical failures. The late levels deserve more playtesting, especially whether players can discover the narrow timing window on 7.

## Prop tuning

Units are Rapier world units with 40 board pixels per metre. The controls abbreviate names to fit a phone.

| Tool | Rule and tradeoff |
|---|---|
| Airbag | Paired pads on a landing trigger once at a gap of 34 px or less and closing speed above 1 m/s. Braking force is 47 × closing speed, capped at 212, for up to 63 ticks (0.525 s). The pads deflate. |
| Damper Strut | Guided compression resists at 23 × closing speed up to 66 force, with 112 px travel and 3.6 mass limit. At a hinged post it applies a restoring torque of 620 per radian plus 48 per rad/s. It gives out past 19 px downward travel or mass 8. |
| Springboard | Fires once inside 7 px above the landing when closing faster than 1 m/s. Returns 26% of relative speed to the deck and 34% to riders. Angle adds −5.7, 0 or +5.7 m/s sideways to riders. |
| Pop Charge | Teal timer cycles through 0.25, 0.75, 1.25, 1.75 and 2.25 s. SEVER removes a support or detaches striped ballast. SHOVE uses four directions, a 98.9° cone and 20–145 px range. Impulse falls linearly toward zero at 180 px. Guided sites use mass × 13, hinge sites 18 for beams or 0.55 for Pips before falloff. |
| Balloon Pair | Two independently mounted upward forces of 12 each. Stack for vertical braking or split to steer two arms. |
| Steering Rope | A Rapier rope joint uses the original distance plus 1 px slack. Hook must be within 180 horizontal px. After the post breaks, weight on a guide or absolute gravitational moment at a hinge above 67, or rotation over 5.2 rad/s, snaps it. |
| Sandbags | Two strapped stacks of mass 1.55 each, friction 2.2 with maximum combine. Split or stack. They add torque and grip but also burden dampers. |

All seven tools feature in full rescues. Balloons previously matched the best single score on seven levels. They now match it on 2, 4, 7 and 8. Levels 1, 3 and 5 offer other tools. Each balloon has 25% less lift. The heavier outer arms on 6 turn the old split Balloons + Damper win into 3/7. The two light floors on 7 still reward split lift. Rope is forgiving on light loads. Bags shine on hinges and are poor brakes on vertical drops. Airbag and Damper are easy to understand but cannot carry the late puzzles alone. Spring is the weakest **directional** choice. Straight up worked in the reference solutions. Sideways shots easily throw a Pip off a safe floor. SHOVE is more sensitive to timing than SEVER. The optional Jack, Wedge and Crumple Scaffold are absent from this build.

## Physics and scoring

Gravity is 16 m/s² downward. Rapier runs at 120 Hz with six solver iterations. Each Pip has radius 0.4 m and mass 0.21. Guided decks translate vertically. Hinged arms rotate on explicit revolute joints. The rear framing is illustrative. Heat, sag, cracks and dust estimate load from deck mass, riders, ballast, mounted weights, lift and supported floors above. They convey approximate strain, not a stress solver. Red wiring marks scheduled cuts only. A post that shears early loses its charge. No collapse paths or survival predictions are drawn.

A closing speed above 4.1 m/s at the receiving floor can shear its post. A hard landing above 6.3 m/s cracks riders on that deck. A Pip also cracks if its downward velocity drops by more than 6.3 m/s in one tick or its center reaches the hay at y = 412. Smaller hits over 2.5 add up to three cosmetic hairlines, at least 15 ticks apart. An intact shell above the hay at the end scores one. A cracked Pip stays dizzy. The crush rule uses impact, with no separate long-duration pressure model.

The first real second plays at 0.35×. The teal Pop adds a short 0.24× beat after the opening slow motion. Playback can run at 4× or skip through every remaining tick. The run ends after 66 quiet ticks following the final scheduled event or at 960 ticks (8 simulated seconds).

## Reproducibility

The deterministic Rapier 2D WASM package is pinned to 0.21.0. Each trial creates a fresh world in fixed order. A seeded integer generator supplies tiny initial Pip velocities. Tools and interchangeable split mounts are sorted before body creation. All decisions use integer tick deadlines. Display frames, canvas trigonometry, blinking, dust and Web Audio never feed back into the solver.

29 replays covering empty boards, 17 wins and four additional trials matched over **15,840 ticks** after the balance changes. Tests compared positions, rotations, velocities, damage, pin events and tool state at every tick in Node, Firefox 162.0.1 and WebKit 27.2. Reversing tool order and interchangeable placements also matched in Node. Browser UI tests use 390 × 844 touch and 1280 × 924 mouse. These are Linux browser tests. They cannot certify every phone, OS or future engine version.

## Level format

In [levels.js](levels.js), add a stage with name, hint, five space-separated tool keys and towers in construction order. Board coordinates start at the upper left. Times in seconds round to the nearest tick.

- `T(x, ys, counts, times, options)` creates guided floors from top to bottom. Parallel arrays give heights, Pip counts and post deadlines. An omitted deadline leaves the post unwired. Use `wide` or `masses` for a broad frame or heavier floors.
- `F(x, y, bias, time, count, options)` sets the hinge offset, primary cut and population. Positive bias lengthens the right arm. Options include `rise` for the hinge drop, `mass`, `other` for a second timed pin and `weight` for detachable ballast with a reverse-biased hinge.
- Array position supplies the alternating archetype label and seed. Append in alternating order. Add two winning plans with different pairs to solutions.js. A move stores tool, mount, optional second mount or mode, and optional timer tick. See `choices` and `moves` in sim.js for enumeration. Extend the campaign-specific test assertions when adding levels.
