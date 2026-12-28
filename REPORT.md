# Holdfast · Final design test

[Play the six levels](https://kevinhegg.github.io/holdfast/) before reading the solutions.

## My call

**I’d park development here.** I can reason about the rebound, rope travel, fuse race and landing route from the drawings. Those are real puzzles. The problem that remains is judging a close overload. I can see why the far passenger matters. I cannot tell by eye that the far dock misses its rating by exactly one unit. I would trust a player who predicts that the empty dock is a better bet. I would also understand a player who feels cheated when the cushioned far landing breaks it.

The brake and the shared rail still ask for some of that judgment. The brake jaws can close while the cable tears or the post buckles. The rail can hold while visibly bending. These are useful counterexamples to hunting for a single signal. They also show the limit of a drawing as a substitute for calibrated measurements.

I would keep this build playable. I would not fund more levels or another redesign on the strength of scripted wins. No fresh human playtest was conducted. The decisive evidence would be a new player pointing to where the pull will go and explaining the likely failure **before** trying the next setting.

## Exhaustive simulations

I ran **336 plans** through the same fixed-step model used by Fire. That covers six empty plans, 58 individual edits and 272 unordered pairs. Settings count separately. Each part takes one setting. Ramp and Cart use the same route slot. Level 1 has just one change and two lever positions. Its charge and post can be inspected but cannot be edited.

| Level | No changes | Best single | Singles tested | Full saves / legal pairs |
|---|---:|---|---:|---:|
| The little seesaw | 0/4 | 4/4 · Even arms | 2 | No legal pairs |
| Out of rope | 0/4 | 4/4 · Twin lines | 7 | 4/16 |
| Catch the brake | 0/4 | 0/4 · all tied | 10 | 2/37 |
| Beat the fuse | 0/5 | 0/5 · all tied | 8 | 2/23 |
| The switchback | 1/4 | 1/4 · several tied | 14 | 4/72 |
| The shared rail | 0/6 | 2/6 · Triple lines, Jack or either wedge | 17 | 3/124 |

No unedited board saves more than a third. Only the tutorials allow one-change wins. **11 of 256** pairs on the remaining four boards save everyone. Every one of the ten verbs occurs in at least one winning pair. No verb appears in every win. The longest arm, sheer ramp and far cart never win. Some legal edits are deliberately unhelpful, so win percentages alone are a poor measure of difficulty.

**Brace bypass.** M slides in a collar, so there is no Brace M action. Brace A, B, C or N paired with Jack saves exactly 2/6 in each case. All three winning pairs use the wedge. On the timing board double Brace saves 0/5.

## How to reason without numbers

1. **The little seesaw.** The roof is solid and the deck springs back. Compare the loop from each resting position with the rafters. The tall loop crosses the roof. The short loop leaves headroom. Choose Even arms.
2. **Out of rope.** The deck has to stop above the straw. Extra strands share the pull but pay out more line. The longer stroke ends in the hay, even though its post bends less. Choose Twin lines.
3. **Catch the brake.** Trace the pull up the fraying line. Sharing it across the pulley gives each strand less to carry. Follow the thinner stream to the lever. Even arms pass along that weak pull and leave daylight between the jaws and wheel. The longest arm asks for the most travel and post force. Choose the intermediate Long arm with either bundle. The jaws grip without using the longest stroke.
4. **Beat the fuse.** The cargo hangs under the deck and the little reserve post takes the whole load if the jack is absent. Turn the grey jack. The fuse track ends before the lift finishes. Delay the charge so the lift finishes first. Neither the projected deck nor the reserve post changes color to signal the result.
5. **The switchback.** The far dock already has a rider. Aim the steep slide at the empty near stripes. The sled gathers speed, so cushion the near landing. The pad squashes and the dock then carries just the new passengers. The gentler slide leaves a different problem at the far dock. Both sets of riders stay there after impact, so reinforce that post.
6. **The shared rail.** The left and middle paths converge on the same support. The right already has a heavy deck. Put Split under the middle deck so part of its weight crosses the fork. Rig the fullest rope bundle on the right. It shares the combined pull and its longest stroke is still above the straw. Alternatively, the raised jack can take the right branch and the right deck together if it rises before they arrive.

## Preview audit

The old preview ran the collapse and passed the outcome back into the drawing. That code is gone. The frozen view builds the apparatus and traces **nominal demand through intact connections**. It does not step Rapier, test a successful catch, choose the surviving support, run the score or ask which riders crack. If a rope would tear, its full proposed path remains visible. If the jack would arrive late, it still previews the entire stroke.

| Pre-fire surface | Information shown | Guard against an answer key |
|---|---|---|
| Title, prompt, plan counter, navigation, zoom recovery | Starting problem, edit history and controls | No recommendation, rating or projected score |
| Level list | Selected board and best stars already earned | Past results only. No grade for a pending plan |
| Pips, sky, hay, roof | Occupants, static weight, physical boundaries | No projected chick faces or shell damage. Live panic and cracks follow Fire |
| Timber and ropes | Weight, bend, vibration, dust and splinters | Continuous response to demand divided by capacity. No threshold color, alarm or failure badge |
| Gold paths and connector pins | Where loads enter, add or split | Same animation and hue at all loads. Thickness varies with force |
| Charges, wires, fuse rings and sequence strip | Cut location, order, schedule and edits | Red identifies a charge. Selection colors identify changes. No pre-fire “late” or “set” status |
| Lever, rebound and pulley | Arm lengths, pivot, swing, rebound height, strand count and end of travel | Same violet pencil strokes for every position, including travel through a boundary |
| Brake | Jaw displacement, spring compression and wheel | No pointer, meter or colored zone. Closing the jaws alone cannot guarantee a rescue |
| Jack, reserve and race bars | Grey idle crank, explicit cost, full stroke and independent deadlines | The fallback and jack heights both remain visible. The race does not stop early to declare a miss |
| Ramp, cart and dock | Exclusive route, sled speed, stripes, resting rider arrows | Path and streaks stay neutral even over a gap. No landing verdict |
| Cushion and brace | Pad compresses during contact. Splints stiffen the timber | Cushion leaves static weight. Brace leaves impact. Neither cancels a cut |
| Wedge, fork, two rails and jack connection | Solid members carry each stream. The shared-rail race marks B’s cut and arrival, C’s cut and jack readiness | The drawing shows available paths independent of eventual failure |
| Part picker, action cards, slots, reset, undo | Available edits, selected setting, remaining room | Same selection styling for every setting. No checkmarks, graded choices or contextual solution hints |
| Help and Details | General rules, dimensions, nominal loads, limits and durations | No comparisons labeled safe or unsafe. Exact engineering arithmetic remains optional |

**Audit judgment.** I found no remaining binary verdict cue. Several losing plans look calmer than winning ones. For example Triple lines eases the post on the rope tutorial but pays out into the hay. On the timing board the same loaded reserve post appears for both an early and a late jack. A player can still discover a solution by experimentation. The tests below cannot certify human comprehension.

## After Fire

- The low roof is a Rapier collider. Both settings rebound. Cracks occur on contact. The brake applies its load at the end of the guided stroke. A weak input line can tear first.
- Delay A with Jack and Sever D with Brace B both clear the timing board. The jack needs 1.5 seconds. Delay moves A from 0.75 to 1.75 seconds.
- On the gentle route, the far pad reduces the hit to 6, but the resident adds 2 against a limit of 7. All four fall. Brace instead lets the post take 12 + 2 at a doubled limit of 14. On the near route, Steep with Cushion holds at 6 of 8. Near cart works with either Cushion or Brace.
- On the shared rail, Split with Triple lines gives M a load of 6 + 3 against 9. N takes (9 + 3) ÷ 3 against 4. Both posts hold exactly at capacity. The other rescues are Split with Jack and Lock right with Jack. The jack rises just 0.05 seconds before the middle deck arrives.
- Results show the actual cause, shell outcomes, changes, firings and stars. Arithmetic stays folded. Saving everyone earns one star. First firing and staying within one edit beyond the slot count each earn another. Adding, replacing or removing a setting counts once. Clearing counts each removal. Inspection costs nothing. Retry keeps the plan and counts. Browser storage keeps unfinished attempts and best stars. Reopening a cleared board from Levels starts a fresh run.

## Verification limits and reproduction

The simulation steps at 120 Hz with deterministic Rapier 2D, fixed guide paths, integer charge ticks and stable ordering. Speed controls change playback only. **210,192 ticks** matched in reversed edit order and in Node, Chromium 158, Firefox 162 and WebKit 27.2 on one host. These comparisons include body state, cuts, loads, breaks and shell outcomes.

The renderer exercised 5,056 sample frames across every legal plan. Seven loaded members were sampled just below and above their ratings at the same animation phase. No pixel exceeded the test’s color tolerance across those boundaries. The jack and reserve region was pixel-identical for a winning and losing timing plan when the fuse and race display were excluded.

A scripted 320 × 568 walkthrough cleared all six with the clock, fuse times and inspector hidden. It used named controls and left the jack cost visible. Ten portrait layouts fit from 320 × 568 through 430 × 932. Pinch recovery went from 5× to 1×. Additional checks cover the roof collision, both far-dock outcomes, setting replacement, star tiers, retry, reload, result inspection and the final return to Levels. These are automated checks on emulated screens.

[Reproduction commands and source map](README.md)
