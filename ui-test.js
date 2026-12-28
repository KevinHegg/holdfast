import { webkit, firefox } from "playwright";
import assert from "node:assert/strict";
const examples = [
  [0, [], 0],
  [0, ["Brace A"], 4],
  [0, ["Counterweight L"], 4],
  [1, ["Brace A"], 0],
  [1, ["Delay A", "Brace B"], 5],
  [2, ["Brace A", "Brace B"], 0],
  [2, ["Cushion Z"], 6],
  [2, ["Cushion U", "Cushion Z"], 9],
  [2, ["Cushion U", "Brace B"], 9],
  [2, ["Sever B", "Brace C"], 9],
];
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
      ...(mobile ? { isMobile: true } : {}),
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(new URL("./dist/index.html", import.meta.url).href);
    await p.waitForSelector("#scene canvas");
    const click = (sel) => (mobile ? p.tap(sel) : p.click(sel));
    const shot = async (name) => {
      if (mobile && process.env.SHOTS) {
        await p.waitForTimeout(190);
        await p.screenshot({ path: "/tmp/test" + name + ".png" });
      }
    };
    await click("#help");
    await shot("help");
    await click("article button");
    await click('[data-id="A"]');
    await click('[data-action="Brace"]');
    await click('[data-id="A"]');
    assert.equal(await p.locator("#edits button").count(), 0);
    for (const [j, [i, plan, score]] of examples.entries()) {
      await click("#levels");
      await click('[data-level="' + i + '"]');
      for (const a of plan) {
        const [action, id] = a.split(" ");
        await click('[data-action="' + action + '"]');
        await click(
          action === "Delay"
            ? '[data-pin="' + id + '"]'
            : '[data-id="' + id + '"]',
        );
      }
      if (j === 4)
        assert.deepEqual(
          await p
            .locator("#timeline button")
            .evaluateAll((bs) => bs.map((b) => b.dataset.pin)),
          ["B", "C", "A"],
        );
      await shot("plan" + j);
      await click("#release");
      if (j === 4) await click("#speed");
      else await click("#skip");
      await p.waitForSelector("#next", { timeout: 12000 });
      const label = await p.innerText("article h2");
      assert.equal(parseInt(label), score, label);
      await click("#inspect");
      await shot("after" + j);
      await click("#results");
      await click("#retry");
      for (const a of plan)
        assert(await p.locator('[aria-label="Remove ' + a + '"]').isVisible());
      if (plan.length) await click("#edits button:first-child");
      assert.equal(
        await p.locator("#edits button").count(),
        Math.max(0, plan.length - 1),
      );
      console.log(engine.name(), j, label);
    }
    await p.setViewportSize({ width: 375, height: 667 });
    await click("#reset");
    await shot("short");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
