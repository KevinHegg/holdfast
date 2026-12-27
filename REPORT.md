# Holdfast · Playtest revision

[Play the five puzzles](https://kevinhegg.github.io/holdfast/)

## Rescue tests

| Level | No props | Best single | Two props | Timed hazard |
| --- | ---: | ---: | ---: | --- |
| Splinter Steps | 0/7 | 4/7 | 7/7 | Weight-triggered break only |
| Ice Run | 0/7 | 4/7 | 7/7 | Hay rises 106 px at 1.8 s |
| Rockfall | 1/7 | 5/7 | 7/7 | A boulder rolls off its ledge at 1.3 s |
| The High Tide | 0/7 | 4/7 | 7/7 | Hay rises 133 px at 1.5 s |
| Against the Clock | 1/8 | 5/8 | 8/8 | A sweep releases two deck latches at 3.0 s |

**Why these are exact maxima.** The center truss divides two independent Rapier worlds. Each has its own seeded generator, bodies, hazards and settling check. A prop and its motion stay in one bay. The other bay always reproduces its empty score. The best possible score on either side is therefore its full group plus the other side’s empty score. Tests reached that bound on both sides of all five puzzles using one prop each. This covers the maximum without sampling every pixel or angle. The tradeoff is that debris cannot cascade between groups. Chain reactions happen within each bay.

## Bolts, load and breakage

- Each end samples its two corners and midpoint against decks, ledges and the ground. A connector bridges up to 4 logical pixels along either axis. Solid overlap blocks placement. Horizontal or vertical placement can snap to a nearby surface within 12 px. Decorative rails, Pips, wheels and other props provide no bolts.
- No bolt means a dynamic body. Stone and ground hold a brace fixed. A bolt on movable wood uses a fixed joint to that body. If a brittle floor or latch breaks, its bolts release and capacity is recomputed.
- A single bolt carries **19** simulation force units. Two bolts carry **125**. The prototype sums normal contact impulses per tick, multiplies by 120 and includes the weight of moving boards fastened to fixed braces. The filtered load retains 94% of its previous value and adds 6% of each new sample. Ten consecutive ticks over capacity snap a brace. Brittle floors fail above 2.4 units for 18 ticks.
- Flex, bleaching, splinters and falling fragments are visual. The collision shape stays rigid until the break disables it. On Splinter Steps, one bolt snapped at tick 91 under a three-Pip landing. A two-bolt span held. On Rockfall the boulder snapped even a two-bolt plank at tick 264.

## Replay and scoring

The build pins deterministic Rapier 2D 0.21.0. Worlds run at 120 Hz with eight solver iterations, 40 px/m and 16 m/s² gravity. Stable insertion order, integer seeds, snapped inputs and a fixed trigonometry table keep rendering out of the physics. The first real second plays at 0.35×. Normal, 4× and skip consume identical ticks. Each side stops after 90 quiet ticks following scheduled motion or at tick 1,440. The Jack travels 78 px over 60 ticks beginning at 2.0 s.

A Pip is saved if its center finishes above the current hay line and it has been pinned for fewer than 36 consecutive ticks. Pinning requires support below and movable debris above. An impact over 0.65 impulse units adds one of three crack stages with a 15-tick cooldown. Shell damage is a visible warning. The final pose reflects the final score, so a Pip can recover after a hard landing.

**Verification.** All 32 scenarios matched on Node 24.24, Firefox 162.0.1 and WebKit 27.2 on one Linux host. The tests compare positions, angles, velocities, pinning, cracks, break times, loads, bolt counts and hay height at every tick plus stop times and individual outcomes. Node also repeats each run and reverses placement order. The UI tests play every perfect rescue with WebKit touch at 390 × 844 and Firefox mouse at 1280 × 924. No physical phone was tested.

**What surprised me.** A pile of rollers can keep the entire group above the original hay line after the deck collapses. Rising hay makes that temporary refuge matter. The Jack can also get a group clear of a rolling boulder that breaks a fully bolted span.

<details><summary>Verified solutions · spoilers</summary>

Coordinates use global board pixels. Each column alone rescues its full group. The Balloon coordinate is its targeting point.

| Level | Left | Right |
| --- | --- | --- |
| Splinter Steps | Plank (96, 228) | Beam (304, 301) |
| Ice Run | Beam (96, 188) | Balloon (230, 282) |
| Rockfall | Jack (96, 267) | Beam (304, 227) |
| The High Tide | Beam (96, 260) | Plank (304, 248) |
| Against the Clock | Beam (96, 204) | Jack (304, 371) |

</details>
