import assert from "node:assert/strict";
import { cases, replay } from "./replay.js";
import { levels } from "./levels.js";
import { plans } from "./solutions.js";
const baseline = [];
let ticks = 0;
for (const [i, [l, plan]] of cases.entries()) {
  const t = await replay(i);
  ticks += t.length;
  const saved = t.at(-1).filter((row) => row[8]).length;
  if (plans[l].includes(plan))
    assert.equal(
      saved,
      levels[l].towers.reduce(
        (a, d) => a + (d.count ?? d.counts.reduce((a, b) => a + b)),
        0,
      ),
    );
  else if (!plan.length) assert.equal(saved, l === 5 ? 1 : 0);
  baseline.push(JSON.stringify(t));
  assert(
    JSON.stringify(await replay(i, true)) === baseline[i],
    "placement order on " + i,
  );
}
console.log(cases.length, "replays", ticks, "ticks match in reverse order");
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
