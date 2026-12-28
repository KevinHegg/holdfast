import assert from "node:assert/strict";
import { levels, cases } from "./levels.js";
import { ready, simulation } from "./sim.js";
await ready;
for (const [i, l] of levels.entries()) {
  const count = [0, 0, 0],
    wins = [0, 0, 0],
    half = [0, 0, 0],
    success = [];
  let empty;
  for (const plan of cases(l)) {
    const s = simulation(l, plan);
    while (!s.step()) {}
    const n = s.pips.filter((p) => p.saved).length,
      total = s.pips.length;
    const k = plan.length;
    count[k]++;
    if (!k) {
      empty = n;
      assert(n * 3 <= total);
    }
    if (n * 2 >= total) half[k]++;
    if (n === total) {
      wins[k]++;
      success.push(plan.join(" + "));
    }
    // Scoring invariants independent of the positions at rest.
    assert.equal(
      n,
      s.fold || s.lost
        ? 0
        : s.pins[1]?.reason === "overload" && !s.hinge
          ? 6
          : total,
      JSON.stringify(plan),
    );
    s.world.free();
  }
  console.log(l.name, { empty, count, wins, half, success });
  assert(wins[2] >= 2);
  if (!i) assert(wins[1] > 0);
  else {
    assert.equal(wins[1], 0);
    assert(wins[2] * 5 < count[2]);
  }
  if (i === 1) assert(success.includes("Delay A + Brace B"));
  if (i === 2) assert(success.every((t) => /Cushion|Sever/.test(t)));
}
