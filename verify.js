import assert from "node:assert/strict";
import { ready, simulation, moves } from "./sim.js";
import { levels } from "./levels.js";
import { plans } from "./solutions.js";
await ready;
function score(l, plan, early = false) {
  const s = simulation(l, plan);
  let failed = false;
  while (!s.step())
    if (early && s.tick % 10 === 0 && s.pips.some((p) => p.cracked)) {
      failed = true;
      break;
    }
  const n = failed ? -1 : s.pips.filter((p) => p.saved).length;
  s.world.free();
  return n;
}
for (const [i, l] of levels.entries()) {
  assert.equal(new Set(l.hand).size, 5);
  assert(l.hand.filter((k) => ["Airbag", "Spring"].includes(k)).length <= 1);
  const n = l.towers.reduce(
    (a, t) => a + (t.count || t.counts.reduce((x, y) => x + y)),
    0,
  );
  const groups = l.hand.map((k) => [...moves(l, k)]);
  const all = groups.flat();
  const empty = score(l, []);
  let balloon = -1,
    best = -1,
    witness;
  for (const p of all) {
    const v = score(l, [p]);
    if (p[0] === "Balloons") balloon = Math.max(v, balloon);
    if (v > best) {
      best = v;
      witness = p;
    }
  }
  console.log(
    i + 1,
    JSON.stringify({ n, empty, best, balloon, witness, singles: all.length }),
  );
  assert(empty * 3 <= n && best < n);
  const pairs = new Set();
  for (const pair of plans[i]) {
    for (const p of pair)
      assert(all.some((q) => JSON.stringify(q) === JSON.stringify(p)));
    assert.equal(score(l, pair), n);
    pairs.add(
      pair
        .map((p) => p[0])
        .sort()
        .join("+"),
    );
  }
  assert(pairs.size >= 2);
  if (i === 3) {
    let count = 0;
    for (let a = 0; a < 5; a++)
      for (let b = a + 1; b < 5; b++)
        for (const p of groups[a])
          for (const q of groups[b]) {
            if ([p, q].some((t) => t[0] === "Pop" && t[2] === -1)) continue;
            count++;
            assert(score(l, [p, q], true) < n, JSON.stringify([p, q]));
          }
    console.log("Cut Loose: all", count, "non-SEVER pairs fail");
  }
}
