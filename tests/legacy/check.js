// Archived pivot rules with only Brace immunity removed. Never imported by the app.
import { levels } from "./levels.js";
import { simulation, ready } from "./sim.js";
import assert from "node:assert/strict";
await ready;
for (const [limit, plan, score] of [
  [8, ["Brace A", "Brace B"], 0],
  [8, ["Delay A", "Brace B"], 0],
  [8, ["Delay A", "Counterweight L"], 0],
  [11, ["Brace A", "Brace B"], 0],
  [11, ["Counterweight L"], 0],
  [11, ["Delay A", "Counterweight L"], 5],
]) {
  const l = structuredClone(levels[1]);
  l.members[0].cap = limit;
  const s = simulation(l, plan);
  while (!s.step()) {}
  const result = s.pips.filter((p) => p.saved).length;
  console.log("Legacy L2, A limit", limit, plan.join(" + "), result);
  assert.equal(result, score);
  s.world.free();
}
