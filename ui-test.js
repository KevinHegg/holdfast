import { webkit, firefox } from "playwright";
import { plans, levels } from "./levels.js";
import assert from "node:assert/strict";
for (const engine of [webkit, firefox]) {
  const mobile = engine === webkit;
  const browser = await engine.launch({
    executablePath: engine.executablePath(),
  });
  try {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1280, height: 924 },
      hasTouch: mobile,
    });
    p.setDefaultTimeout(18000);
    p.on("pageerror", (e) => console.error(e.message));
    await p.goto(new URL("./dist/index.html", import.meta.url).href);
    await p.waitForSelector("#scene canvas");
    const click = async (selector) =>
      mobile ? p.tap(selector) : p.click(selector);
    const rect = await p.locator("#scene").boundingBox();
    for (const [i, plan] of plans.entries()) {
      for (const [key, x, y, a = 0] of plan) {
        const selector = '[data-key="' + key + '"]';
        const X = rect.x + (rect.width * x) / 400,
          Y = rect.y + (rect.height * y) / 480;
        if (mobile) {
          await click(selector);
          await p.touchscreen.tap(X, Y);
        } else {
          const r = await p.locator(selector).boundingBox();
          await p.mouse.move(r.x + 25, r.y + 35);
          await p.mouse.down();
          await p.mouse.move(X, Y, { steps: 8 });
          await p.mouse.up();
        }
        for (let j = 0; j < a; j += 15) await click("#right");
        await click("#confirm");
      }
      await click("#release");
      await p.waitForSelector("#next");
      const score = await p.innerText("h2");
      console.log(engine.name(), i, score);
      assert(
        score.startsWith(levels[i].parts.filter((q) => q.pip).length + " of"),
      );
      await click("#next");
    }
  } finally {
    await browser.close();
  }
}
