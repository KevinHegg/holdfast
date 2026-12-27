import assert from "node:assert/strict";
import { replay } from "./replay.js";
const baseline = await replay();
assert.deepEqual(await replay(), baseline);
assert.deepEqual(await replay(true), baseline);
console.table(
  baseline.map(({ name, plan, tick, flags }) => ({
    name,
    props: plan.map((p) => p[0]).join(" + "),
    tick,
    flags,
  })),
);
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
      const actual = await page.evaluate(async () => {
        const out = await suite.replay();
        return JSON.stringify(out);
      });
      assert(
        JSON.stringify(baseline) === actual,
        engine.name() + " trace diverged",
      );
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
