import assert from "node:assert/strict";
import { levels } from "./levels.js";
import { ready, simulation, moves } from "./sim.js";
await ready;
for (const i of [4, 6]) {
  const l = levels[i],
    groups = l.hand.map((k) => [...moves(l, k)]);
  let wins = 0,
    fail = 0,
    total = 0;
  for (const [j, group] of groups.entries())
    for (const next of groups.slice(j + 1))
      for (const a of group)
        for (const b of next) {
          total++;
          const s = simulation(l, [a, b]);
          while (!s.step() && !s.pips.some((p) => p.cracked)) {}
          if (s.pips.every((p) => p.saved)) {
            wins++;
            if (s.pins.some((p) => p.cascade && p.at == null)) {
              if (!fail) console.log(i, a, b);
              fail++;
            }
          }
          s.world.free();
        }
  console.log(
    l.name,
    total,
    "pairs",
    wins,
    "full rescues",
    fail,
    "wins with foundation shear",
  );
  assert(wins > 0 && fail === 0);
}
