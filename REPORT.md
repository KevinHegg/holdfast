# Holdfast · Machine test

[Play before reading the solutions](https://kevinhegg.github.io/holdfast/)

## Verdict

I would run another blind playtest. The strongest puzzle is the shared rail. You can predict the split, watch one side pick up the other deck’s weight, and explain exactly why the second arrival breaks a post or leaves it at capacity. The most surprising move is sending **more** weight to an already overloaded line because one pulley divides both contributions.

I am less convinced by the difficulty of Levels 3 and 4. A player can compare the inspector rows to find the two viable ratios. The jack deadline is conspicuous. Also, “brace the shared post, jack the other deck” still clears the finale without using the wedge. I kept that physically consistent solution. A low winning percentage overstates the difficulty because some legal edits, especially bracing a charged pin, are obviously unhelpful. These are observations from simulations and scripted playthroughs. A fresh human player has yet to test this build.

## Exhaustive results

The sweep ran the game simulation to completion for **380 plans** across six levels, including 6 empty plans, 65 singles and 309 distinct pairs. Every notch, rope count, mode and destination is a separate choice. One change per target. A ramp and a cart occupy the same route. Reversing two choices counts only once. “Half” includes full rescues.

| Level | No edits | Best single | Singles tested | Full pairs / legal pairs | Full rate | Pairs saving at least half |
|---|---:|---|---:|---:|---:|---:|
| 1 · The long stroke · tutorial | 0/4 | 4/4 · Lever 1:1 | 8 | 5/21 | 23.8% | 5 |
| 2 · Out of rope · tutorial | 0/4 | 4/4 · Two ropes | 7 | 4/16 | 25.0% | 4 |
| 3 · Compound interest | 0/4 | 0/4 · all tied | 10 | 2/37 | 5.4% | 2 |
| 4 · Borrowed time | 0/5 | 0/5 · all tied | 8 | 2/23 | 8.7% | 2 |
| 5 · The switchback | 1/4 | 1/4 · e.g. Ramp 54° | 14 | 4/72 | 5.6% | 4 |
| 6 · The shared rail | 0/6 | 4/6 · Brace M | 18 | 5/140 | 3.6% | 17 |

Every empty score is at most one third. No single wins after the tutorials. **13 of 272** non-tutorial pairs save everyone. Brace appears in five of those 13. No verb appears in every winning pair. All six machines contribute to at least one full save. The 70° slope and Far cart never win. The 3:1 lever needs a second change to win in the tutorial and never wins the compound level. The Cart is useful, though the near route overlaps the ramp’s role.

## Rules and tradeoffs

All quantities are puzzle units. Crossing a limit breaks the receiving support immediately. Equality holds. A broken post drops every deck relying on it. An unconnected deck falls when its pin is cut. A failed deck, a launch or reaching the hay cracks a shell. Riders can survive a hard landing on an intact dock, with scuffs during the descent. The results count intact shells.

| Edit | Transformation | Cost or condition |
|---|---|---|
| Brace | Doubles capacity | Cannot block or delay any charge. Charged pins start at their static rating and receive no extra load before the cut. |
| Delay / Sever | Add 1.0s / cut at 0s | Sever goes first on a tie. The strip updates before firing. |
| Cushion | Reduces one impact to 1× | Covers one striped dock and deflates. Its own deck load still counts. |
| Lever | Notch r = 1, 2 or 3. Multiply force and travel by r. | Base stroke times 1, 0.5, 1.5s. The third notch has a damped return. Speed above 3 units/s at a held stop launches and cracks the riders. |
| Pulley | n = 2 or 3. Divide line load by n. | Multiply travel and stroke time by n. Pulley alone uses 1.2s per stage on the press. The shared rail uses 0.4s and 3 units per stage on C. |
| Screw jack | Takes up to 24 after 1.5s | A cut before engagement misses it. On the shared rail it can take B’s right share at arrival and C at its cut. |
| Ramp | 36°, 54°, 70° give 2×, 3×, 4× impact in 1.6, 1.1, 0.8s | For a 176-pixel fall from x=70, rounded runs are 242, 128, 64. The sled center must finish within 24 of x=198 or 312. |
| Cart | Near or Far converts the fall to a roll over 128 or 242 pixels | 1.4s total, half descending and half rolling. Near hits at 2×, Far at 3×. No winch. |
| Wedge | Lock raises B’s stop by 12 pixels and sends 3 each way. Split opens the hinge, shifts the deck 32 pixels and sends all 6 right. | Lock depends on both supports. Split concentrates the force on one. |

The guided press uses **line = weight ÷ n**, **output = line × r**, **drop = stroke × n × r**, **speed = drop ÷ duration**. Missing ratios default to 1. At least one machine must connect the press. These are game rules, including the damped return and discrete impact factors. The lever uses sliding end connections so its pivot stays fixed while the deck remains level.

## What works and why

1. **Lever.** 1:1 sends 4 to an 8-limit post at 1 unit/s. 2:1 holds at 8 but launches at 4 units/s. 3:1 travels at 2 units/s but sends 12. Bracing B makes that last option safe.
2. **Pulley.** Two ropes give 12 ÷ 2 = 6 and 6 units of travel. Three give 4 but need 9 units. The hay interrupts the stroke at 8.
3. **Compound.** The incoming line can take 6, and the brake requires at least 8. Two ropes and 2:1 give 12 output and 2 travel. Three ropes and 2:1 give 8 and 3. Both stop short of 4. An early test exposed a shortcut through bracing the input. The 6 rating now belongs to the line itself.
4. **Timing.** Delay A moves 0.75s to 1.75s, after the 1.5s jack. Alternatively, Sever D removes 12 and Brace B raises 5 to 10, enough for the remaining 6. Bracing both A and B saves 0/5.
5. **Geometry.** Ramp 36° plus Brace F holds at 6 × 2 + 2 = 14. Ramp 54° plus Cushion N lands 6 on an 8-limit dock. Near cart works with either Cushion N or Brace N. A cushion on the far dock still leaves 6 + 2 above 7.
6. **Shared rail.** A, B and C carry 6, 6 and 9. M allows 9 and N allows 4. With Lock and three ropes, M carries 6 + 3 = 9. N takes 3 ÷ 3 at 1.55s, then (3 + 9) ÷ 3 = 4 at 3.3s. Other wins are three ropes with Brace M, or Jack with Lock, Split or Brace M. The jack engages just 0.05s before B lands.

## Previous Level 2 regression

The archived timing puzzle lost its original solution under the new rule. **Brace A + Brace B and Delay A + Brace B both save 0/5.** B gets cut at 1.0s even when braced. Delay A plus the left counterweight also fails at the old A limit of 8 because the starting load is 2 + 6 + 3 = 11.

I tested a corrected fixture with A rated 11. Delay A plus the left counterweight saves 5/5. The cargo leaves at 1.25s, balancing both sides at 5 before A fires at 1.5s. The weight alone and double Brace both save 0/5. This fixture lives under tests/legacy. I retired the old set from play and used Level 4 for the new timing test.

## Determinism and visual checks

The model advances in 1/120s ticks. Firing order uses integer times, then Sever priority and stable part IDs. No gameplay random numbers, wall-clock deadlines or pointer coordinates enter the solver. Motion uses fixed endpoints and integer durations. Rapier 2D deterministic compat 0.21.0 runs with gravity 18 and six solver iterations. Guided decks and attached riders follow the calculated motion. Failed decks and loose riders become dynamic. Phaser renders those bodies. A first-charge beat, fast-forward and skip change how many ticks are processed per frame.

The replay suite compared **236,532 ticks** across all 380 plans against reversed edit order and against Firefox 162, WebKit 27.2 and Chromium 158. It compares body positions, rotation, velocities, failure and shell states, post loads and breaks, firing ticks and result flags. The verifier independently checks supported riders and final winning deck coordinates, including the projected dock, notch travel and wedge offset. Browser checks cover 18 plans with touch in WebKit and mouse in Firefox, changing a setting, timeline order, retry, results and clearing. Chromium pinch testing returned from 5× to 1×. These checks used one host. They do not certify every physical phone.

Run `npm run verify` for the exhaustive tables and archived regression. See [README](README.md) for browser replay commands.
