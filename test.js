import assert from "node:assert/strict";
import { replay, cases } from "./replay.js";
import { levels } from "./levels.js";
import { valid, preview, simulation, ready } from "./sim.js";
await ready;
const baseline = [];
const count = (bits) => [...bits].filter((c) => c === "1").length;
const expectedEmpty = [0, 0, 1, 0, 1],
  expectedBest = [4, 4, 5, 4, 5];
for (const [i, l] of levels.entries()) {
  const rows = await replay(i);
  assert.deepEqual(await replay(i), rows);
  assert.deepEqual(await replay(i, true), rows);
  const [empty, left, right, win] = rows.map((r) => r.flags);
  const split = l.parts.filter((p) => p.pip && p.x < 200).length;
  // Since a single prop can only act in one world, all Pips there plus
  // the untouched side's baseline is a hard bound. Require BOTH witnesses.
  const allLeft = "1".repeat(split),
    allRight = "1".repeat(empty.length - split);
  assert.equal(left, allLeft + empty.slice(split));
  assert.equal(right, empty.slice(0, split) + allRight);
  assert.equal(win, allLeft + allRight);
  const best = Math.max(count(left), count(right));
  assert.equal(count(empty), expectedEmpty[i]);
  assert.equal(best, expectedBest[i]);
  assert(best < win.length && count(empty) * 3 <= win.length);
  for (const r of rows) {
    assert(r.trace.every(Number.isFinite));
    if (r.plan.length === 1) assert(count(r.flags) <= best);
  }
  console.log(
    l.name,
    "empty",
    count(empty),
    "best single",
    best,
    "both",
    count(win),
    "of",
    win.length,
  );
  baseline.push(JSON.stringify(rows));
}
function check(i, idx, bolts, shouldBreak) {
  const plan = cases(i)[idx],
    l = levels[i];
  assert.equal(preview(l.parts, plan[0]).bolts, bolts);
  const s = simulation(l, plan);
  while (!s.step()) {}
  const p = s.items.find((p) => p.brace);
  assert.equal(Boolean(p.broken), shouldBreak);
  if (!bolts) assert(p.y > plan[0][2] + 40);
  if (shouldBreak) assert(s.pips.some((q) => q.cracks));
  s.world.free();
}
check(0, 1, 2, false);
check(0, 4, 0, false);
check(0, 5, 1, true);
check(0, 6, 1, false);
check(2, 4, 2, true);
assert(!valid(levels[0], [["Beam", 200, 290]]));
assert(!valid(levels[0], [["Beam", 96, 150]]));
if (process.argv.includes("--browser")) {
  const { build } = await import("esbuild");
  const { firefox, webkit } = await import("playwright");
  const bundle = await build({
    entryPoints: ["replay.js"],
    bundle: true,
    format: "iife",
    globalName: "suite",
    write: false,
  });
  for (const engine of [firefox, webkit]) {
    const browser = await engine.launch({
      executablePath: engine.executablePath(),
    });
    try {
      const page = await browser.newPage();
      await page.addScriptTag({ content: bundle.outputFiles[0].text });
      for (const [i, expected] of baseline.entries()) {
        const actual = await page.evaluate(
          async (i) => JSON.stringify(await suite.replay(i)),
          i,
        );
        assert(actual === expected, engine.name() + " trace diverged on " + i);
      }
      console.log(
        engine.name(),
        browser.version(),
        "matches Node on all ticks",
      );
    } finally {
      await browser.close();
    }
  }
}
