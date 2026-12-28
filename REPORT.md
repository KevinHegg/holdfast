# Holdfast · Visual intuition

[Play the six levels](https://kevinhegg.github.io/holdfast/) before reading the solutions.

## Will this feel clever?

I think the switchback and shared rail have the best chance. On the switchback you can see a Pip headed for the wrong dock, move the slide, then realize that getting there faster creates a second problem. On the rail you can move a problem from one post to another and catch both loads together. Both give you a reason to predict what will happen before you fire.

**The brake is the weak spot.** Reading a needle is easy. Understanding why a softer pull needs a longer lever is harder. Someone could hunt for green without learning the connection. The first two tutorials are intentionally generous, and the low proportion of winning pairs later on exaggerates difficulty because some edits are obviously unhelpful.

The walkthrough below is my reading of the pictures. No new human playtest has run. I would ask a fresh player to point to the next break and explain what the next edit will change **before tapping it**, especially on the brake and rail. That distinguishes prediction from searching for a calm board.

## Reading the board

| Cue | What to watch |
|---|---|
| Weight | A moving glow runs along the load path. Thick trails carry more. Follow them through beams, ropes and posts to see where the weight goes. |
| Strain and failure | Loaded wood bows, warms, splinters and shakes. Pips lean, grip and panic. Amber can hold. A red pulse and broken-wood mark warn of a break. A wired charge and emptying ring mark a scheduled cut. |
| Lever and pulley | The triangle moves to change the arm lengths. Dashed arcs show the swing and a red toss shows a launch. Count hanging lines and compare the ghost deck to the hay. The brake needle shows too little push, a holding range and too much push. |
| Ramp and cart | Follow the moving ghost, streaks and striped destination. A slide gets steeper and faster as its reach shortens. A cart drops to its track and rolls. A cushion squashes on arrival. |
| Screw jack and Delay | The grey handle is idle. Selecting it costs nothing. **Turn jack (1 change)** starts the crank. Watch the filling ring race the fuse. Delay moves the charge on the strip and extends its burn. |
| Wedge and Brace | Split branches the stream. Lock right routes it all to the right. Straps stiffen timber and ease strain. They cannot stop a charge. |

There is no formula strip. **Details** holds the measurements, and **What happened?** expands the arithmetic after a run. Previewing simulates the plan through the load transfers and caches the result for that plan. The live run uses the same rules. The preview is a diagram of the stops, paths and danger, not a replay of flying debris.

## Solving from pictures alone

1. **The little seesaw.** Look for the red toss above the long arm. Center the triangle with **Even arms**. The toss disappears and the deck stops just below the chicks. Leave the spare change alone.
2. **Out of rope.** Compare the dashed decks. Extra strands soften the pull but put the outline in the straw. **Twin lines** leave a gap above the hay. The amber post can bend that far.
3. **Catch the brake.** Add a pulley until the cable stops flashing. Now the pointer falls short. Move the triangle with **Long arm** until the pointer sits in green with the deck clear of the hay. Either rope bundle works at that notch.
4. **Beat the fuse.** Tap the grey crank and turn it. The ghost runs out of time before reaching the deck. Delay the red charge until the jack comes first on the strip. Watch the head meet the falling deck.
5. **The switchback.** Aim the **Steep** slide at the near stripes. The streaking chick reaches the dock but the post pulses red. Put a **Cushion** there to soften the landing. The gentle slide to the far stripes with a strapped post also works.
6. **The shared rail.** Watch the middle stream pile onto the left rail. Choose **Split**. The left settles to amber and the right still pulses. Choose the fullest rope bundle on the right to thin the combined pull. Both branches now hold, and the right ghost stays above the straw.

## Exhaustive results

The sweep ran **357 plans** to completion. That includes six empty plans, 63 singles and 288 unordered legal pairs. Every notch, rope count, slope, route and mode counts separately. Each target takes one edit, so a ramp and a cart compete for the same route.

| Level | No edits | Best single | Singles tested | Full saves / legal pairs | Full rate |
|---|---:|---|---:|---:|---:|
| 1 · The little seesaw · tutorial | 0/4 | 4/4 · Even arms | 7 | 4/16 | 25.0% |
| 2 · Out of rope · tutorial | 0/4 | 4/4 · Twin lines | 7 | 4/16 | 25.0% |
| 3 · Catch the brake | 0/4 | 0/4 · all tied | 10 | 2/37 | 5.4% |
| 4 · Beat the fuse | 0/5 | 0/5 · all tied | 8 | 2/23 | 8.7% |
| 5 · The switchback | 1/4 | 1/4 · including Steep | 14 | 4/72 | 5.6% |
| 6 · The shared rail | 0/6 | 2/6 · Triple lines, either wedge or Jack | 17 | 3/124 | 2.4% |

Every empty run saves at most a third. Only the tutorials allow a single-edit win. **11 of 256** pairs save everyone after the tutorials. No verb appears in every winning pair. All ten verbs participate in a win. The longest lever, steepest ramp and far cart never win in these levels.

**Brace bypass closed.** The moving rail M rides in a collar and cannot take a fixed splint. Every remaining Jack plus Brace combination (A, B, C or N) saves exactly **2/6**. Every full rescue uses the wedge. The complete list is Split with Triple lines, Split with Jack, and Lock right with Jack. On the timing level, bracing both A and B saves **0/5**. Delay A with Jack and Sever D with Brace B each save **5/5**.

## Model and checks

All quantities are puzzle units. Crossing a limit breaks the receiving support immediately. Equality holds. A broken post drops every deck relying on it. An unconnected deck falls when its pin is cut. A failed deck, a launch or reaching the hay cracks a shell. Riders can survive a hard landing on an intact dock, with scuffs on impact. The results count intact shells.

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
| Wedge | Split raises B’s stop by 12 pixels and sends 3 each way. Lock right opens the hinge, shifts the deck 32 pixels and sends all 6 right. | Split depends on both supports. Lock right concentrates the force on one. |

The guided press uses **line = weight ÷ n**, **output = line × r**, **drop = stroke × n × r**, **speed = drop ÷ duration**. Missing ratios default to 1. At least one machine must connect the press. These are game rules, including the damped return and discrete impact factors. The lever uses sliding end connections so its pivot stays fixed while the deck remains level.

The seesaw offers only even and long arms. Its post limit is 12, above both outputs, leaving launch as the only constraint. On the brake the cable can carry 6 and the brake accepts 8 through 12. The two working combinations deliver 12 or 8. On the switchback, Near cart with either Cushion N or Brace N completes the list of wins. On the rail, Split with Triple lines sends 6 + 3 to M and (3 + 9) ÷ 3 to N. Both are exactly at capacity. A turned jack finishes rising just 0.05s before the right share arrives.

The model advances in 1/120s ticks. Firing order uses integer times, then Sever priority and stable part IDs. No gameplay random numbers, wall-clock deadlines or pointer coordinates enter the solver. Motion uses fixed endpoints and integer durations. Rapier 2D deterministic compat 0.21.0 runs with gravity 18 and six solver iterations. Guided decks and attached riders follow the calculated motion. Failed decks and loose riders become dynamic. Phaser renders those bodies. A first-charge beat, fast-forward and skip change how many ticks are processed per frame.

The replay suite matched **221,328 ticks** across all 357 plans in reversed edit order and in Firefox 162, WebKit 27.2 and Chromium 158 against Node on one host. It compared body states, charge ticks, loads, breakage and rider outcomes. The verifier checks the frozen forecast against the live run and verifies the final positions of rescued riders and decks.

Browser tests exercised 22 plans each with touch in WebKit and mouse in Firefox, including undo, retry, speed controls, the last Next button and completion marks after reload. A Chromium rendering sweep drew 5,285 sampled frames across every plan. A scripted 320 × 568 touch run cleared all levels with the clock, fuse times and Details hidden. It used the named controls and left the jack cost visible. Pinch recovery returned from 5× to 1×. These checks cover the software on one host. They cannot establish what a first-time player understands or certify every physical phone.

See [README](README.md) to reproduce the checks.
