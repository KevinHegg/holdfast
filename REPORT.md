# Holdfast · Three-level pivot test

**My verdict is mixed. I would run the fresh-player test and withhold a pass.** The first hinge gives a readable cause and effect. The second level lets a player win by bracing both posts without noticing the cargo transfer. On the third, cushioning both marked landings works even if the player never calculates an impact. All three diagrams can be reasoned through. A victory alone is weak evidence that someone did so.

## Exhaustive results

Scores count Pips with intact shells. The half column includes full saves and rounds the threshold up. Every trial runs to completion, including losses.

| Level | No edits | Full singles | Legal pairs | Full pairs | At least half |
|---|---:|---:|---:|---:|---:|
| 1 · The long arm | 0/4 | 2/5 | 7 | 4 (57.1%) | 4/7 |
| 2 · Changing sides | 0/5 | 0/11 | 46 | 8 (17.4%) | 8/46 |
| 3 · Down the line | 0/9 | 0/13 | 68 | 3 (4.4%) | 12/68 |

The search covered all 153 plans, including 121 unordered pairs. The same action can be used twice on different targets. One target accepts one edit, so changing a member from Brace to Delay replaces the first change. Each side and each landing is a separate target. An unwired member can be braced or severed but has no delay. The two hinge diagrams have no landing zones. The vertical stack has no pivot to counterweight. Fixed guides, the permanent pivot and scenery are outside the editable plan.

## What the player can predict

**1 · The long arm.** The right arm carries 5 against 2 on the left. A cuts at zero. Bracing A keeps the heavy side supported. Adding 3 to the left instead balances the hinge and also saves all four. Either win uses one change.

**2 · Changing sides.** A cuts at 0.50 s, B at 1.00 s and C at 1.25 s. The left side starts at 2 + 6 against 5. Delaying A to 1.50 s keeps it standing until C drops the hanging 6. The right side then carries the greater load. Bracing B preserves the support it needs. Bracing A alone fails because B is already gone when C cuts. The result log shows the new loads and the direction of the fold.

Only one of eight winning pairs uses Delay. The seven alternatives are Brace A with Brace B, Brace C or left weight, Brace B with Sever C or right weight, Brace C with right weight, and Sever C with left weight. This is the weakest test of sequence reasoning.

**3 · Down the line.** A and D are the post and beam in one support path. Losing either drops the top. Each floor weighs 3. An unprotected first impact on the middle post is 3 + 4 × 3 = 15. Even braced, B carries only 12. When B snaps, the two floors together hit C at 3 + 4 × 6 = 27 against 10. B can fail well before its own charge. C has no charge.

Exactly three pairs save everyone.

- Cushion upper and Brace B. The first impact is 6 and B survives its later charge.
- Cushion both landings. B takes 6. Its charge then drops both floors onto C for a combined load of 9.
- Sever B and Brace C. B releases before the top drops. The braced base receives two separate hits of 15 and 18, both within 20. The top never joins a falling middle floor. This is the strongest test of an actual prediction.

A lower cushion alone saves six. The middle post still snaps and cracks its three riders. That provides a useful starting point for a one-variable retry.

## Structural rules

- Load numbers include the riders. A brace doubles a printed capacity and resists its scheduled charge. A load exactly at capacity holds. Greater load breaks the member. Delay adds 120 ticks. Sever replaces the scheduled cut with a cut at tick zero before normal charges. Equal-time ties within a class use declaration order.
- On an equal-arm hinge each standing side post is checked against that side’s load. Removing the heavier side’s support trips a one-way notch. A tie holds. A counterweight adds 3 to its side and a mass-3 collider. The hinge is guided at 2.1 + 0.34 × load difference radians per second until it reaches about 1.26 radians. Subsequent cuts cannot reverse a committed fold.
- Vertical guides carry the decks under gravity. The catch engages at a center separation of 62 board pixels and keeps 60 pixels between landed floors. A landing adds four times the incoming weight to the weight already resting on its receiver. A cushion takes one hit at normal weight, then deflates. Floors that land together travel together. Hits on a settled stack pass down to its standing support. These thresholds deliberately abstract drop height and contact jitter.
- A sheared receiving post cracks its own riders. A base lost into the hay cracks the stack. A committed fold beyond one radian cracks all riders on that deck. Any Pip reaching the hay at y = 412 cracks. Smaller knocks add cosmetic hairlines when vertical speed drops by more than 2.5 m/s in a tick. Intact Pips cheer. The shell art is unchanged.
- Red wiring, blink and timers describe the plan. Teal marks edits. A scheduled member may shear early, in which case the strip marks it broken. Strain is an approximate load-to-capacity illustration. The score log reports actual failures and impact arithmetic after release. The opening ten seconds are a frozen narrative cue.

## Reproducibility and playtest limits

Rapier 2D deterministic WASM 0.21.0 runs at 120 Hz with six solver iterations and gravity 16 m/s². One metre spans 40 pixels. Each run builds a fresh world in declared order. No random inputs enter physics. The schedule and decisions use integer ticks. The first firing gets a slow beat. Fast-forward and skip consume the same steps. Playback ends 348 ticks after the last scheduled event.

All 153 plans matched under reversed edit order in Node and across Node, Firefox and WebKit over **79,248 ticks**. Each comparison covered body positions, rotation, velocities, shell damage and final scores, pin and cushion events and structural state. Browser tests also exercised tap-first and action-first editing, timeline reorder, firing, fast-forward, skipping, inspection, retry and removal. Chromium mobile emulation tested zoom recovery. These tests ran on Linux, not physical phones.

## The gate

Give a fresh player the game without this report. Before firing, ask once, “What do you expect to happen first, and why?” Listen for a prediction about the weight switching sides or a floor carrying the next impact. On Retry, listen for which single edit they change and why. A player who names only the buttons, wins by doubling up or cycles through pairs has not demonstrated the reasoning loop. No independent player was observed during this build. If that is how the fresh session goes, I would stop.
