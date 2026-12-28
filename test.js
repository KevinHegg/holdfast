import assert from "node:assert/strict";
import { runs, replay } from "./replay.js";
const baseline = [];
let ticks = 0;
for (let i = 0; i < runs.length; i++) {
  const t = await replay(i);
  ticks += t.length;
  baseline.push(JSON.stringify(t));
  assert(
    JSON.stringify(await replay(i, true)) === baseline[i],
    "Reversal diverged on " + i,
  );
}
console.log(runs.length, "replays", ticks, "ticks match in reverse order");
if (process.argv.includes("--browser")) {
  const { build } = await import("esbuild");
  const { firefox, webkit, chromium } = await import("playwright");
  const bundle = await build({
    entryPoints: ["replay.js"],
    bundle: true,
    format: "iife",
    globalName: "suite",
    write: false,
  });
  for (const engine of [
    firefox,
    webkit,
    ...(process.env.CHROME_PATH ? [chromium] : []),
  ]) {
    const browser = await engine.launch({
      executablePath:
        engine === chromium ? process.env.CHROME_PATH : engine.executablePath(),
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
