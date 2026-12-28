import assert from "node:assert/strict";
import { levels, cases, parts, options } from "./levels.js";
import { ready, simulation, preview } from "./sim.js";
import "./tests/legacy/check.js";
await ready;
let universal,
  used = new Set();
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, a + " vs " + b);
for (const [i, l] of levels.entries()) {
  const totals = [0, 0, 0],
    full = [0, 0, 0],
    wins = [],
    scores = {};
  let empty,
    best = 0,
    half = 0,
    count = 0;
  const seen = new Set();
  for (const plan of cases(l)) {
    const key = plan.slice().sort().join("+");
    assert(!seen.has(key));
    seen.add(key);
    const s = simulation(l, plan);
    while (!s.step()) {}
    const frozen = preview(l, plan);
    assert(
      !/"(?:forecast|saved|cracked|fail|launched|broken|fired|hit|destination|world)":/.test(
        JSON.stringify(frozen),
      ),
      key,
    );
    assert.deepEqual(frozen, preview(l, [...plan].reverse()));
    for (const d of s.decks)
      if (d.destination && d.fail == null) {
        near(d.destination.x, d.x);
        near(d.destination.y, d.y);
      }
    if (l.roof && plan.length) {
      assert.equal(
        s.pips.filter((p) => p.cracked).length,
        plan[0] === "Lever L 1" ? 0 : 4,
      );
      assert(s.pips.every((p) => p.y < s.decks[0].y));
    }
    const n = s.pips.filter((p) => p.saved).length;
    count = s.pips.length;
    totals[plan.length]++;
    if (!plan.length) empty = n;
    if (plan.length === 1) {
      best = Math.max(best, n);
      scores[plan[0]] = n;
    }
    if (plan.length === 2 && 2 * n >= count) half++;
    for (const p of s.pins) assert.equal(p.fired, p.at);
    for (const p of s.pips) {
      assert.ok(Number.isFinite(p.x + p.y));
      if (p.saved) {
        const d = s.decks[p.row];
        assert.equal(d.fail, undefined);
        if (!l.roof) near(p.y, d.y - 23);
        else assert(Math.abs(p.y - d.y + 22) < 1);
        near(p.x, d.x + p.dx);
        assert(d.y < 420);
        for (const id of d.supports || [])
          assert.equal(s.posts[id].broken, undefined);
      } else assert(p.cracked);
    }
    if (n === count) {
      wins.push(plan.join(" + "));
      full[plan.length]++;
      const verbs = plan.map((a) => a.split(" ")[0]);
      if (plan.length === 2) {
        for (const v of verbs) used.add(v);
        universal = universal
          ? universal.filter((v) => verbs.includes(v))
          : verbs;
      }
      const [d, b, c] = s.decks;
      if (l.type === "press") near(d.y, d.oy + s.travel * l.unit);
      if (i === 2) assert.deepEqual(verbs.sort(), ["Lever", "Pulley"]);
      if (i === 3) near(d.y, s.jack ? 183 : 226);
      if (i === 4) {
        near(d.x, s.route.x);
        near(d.y, 326);
        assert.ok(s.route.dock);
      }
      if (i === 5) {
        near(d.y, 199);
        near(b.y, s.shift === 3 ? 187 : 199);
        near(c.y, s.jack ? 176 : 145 + 54 * s.n);
      }
    }
    if (i === 0 && key === "Lever L 2") {
      assert.equal(s.posts.B.load, 8);
      assert(s.events.some((e) => e.msg.includes("launched")));
    }
    if (
      i === 5 &&
      plan.includes("Jack J") &&
      plan.some((a) => a.startsWith("Brace "))
    ) {
      assert(n < count);
      console.log("Jack + brace", key, n);
    }
    if (i === 5 && n === count)
      assert(plan.some((a) => a.startsWith("Wedge ")));
    if (i === 5) assert(!plan.includes("Brace M"));
    if (i === 3 && key === "Brace A+Brace B") assert.equal(n, 0);
    s.world.free();
  }
  const widths = parts(l).map((p) => options(p).length);
  const pairs = widths
    .flatMap((a, j) => widths.slice(j + 1).map((b) => a * b))
    .reduce((x, y) => x + y);
  assert.equal(totals[2], pairs);
  assert.equal(
    totals[1],
    widths.reduce((x, y) => x + y),
  );
  assert(empty * 3 <= count);
  if (l.budget === 1) assert(full[1] === 1 && !totals[2]);
  else assert(full[2] >= 2);
  if (!l.tutorial) {
    assert(best < count);
    assert(full[2] / pairs < 0.1);
  }
  if (i === 3) assert(wins.includes("Delay A + Jack J"));
  console.log(l.name, {
    count,
    empty,
    totals,
    best,
    bestMoves: best
      ? Object.keys(scores).filter((k) => scores[k] === best)
      : [],
    full,
    half,
    wins,
  });
}
assert.deepEqual(universal, []);
for (const v of ["Lever", "Pulley", "Jack", "Ramp", "Cart", "Wedge"])
  assert(used.has(v));
console.log("Winning verbs", Array.from(used), "Universal", universal);
