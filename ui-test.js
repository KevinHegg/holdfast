import { webkit, firefox } from "playwright";
import assert from "node:assert/strict";
const examples = [
  [0, ["Lever L 1"], 4],
  [1, ["Pulley P 2"], 4],
  [2, ["Lever L 2", "Pulley P 3"], 4],
  [3, ["Delay A", "Jack J"], 5],
  [4, ["Ramp R 54", "Cushion N"], 4],
  [5, ["Pulley P 3", "Wedge W Split"], 6],
  [5, ["Wedge W Lock", "Jack J"], 6],
  [3, ["Brace A", "Brace B"], 0],
  [0, ["Lever L 2"], 0],
  [4, ["Cart R Near", "Brace N"], 4],
  [4, ["Ramp R 36", "Brace F"], 4],
  [5, [], 0],
  [5, ["Jack J", "Brace N"], 2],
  [1, ["Pulley P 3"], 0],
  [3, ["Sever D", "Brace B"], 5],
  [5, ["Delay A", "Sever N"], 0],
  [4, ["Ramp R 70"], 1],
  [2, ["Pulley P 2", "Lever L 2"], 4],
  [3, ["Jack J"], 0],
  [2, ["Lever L 2"], 0],
  [2, ["Pulley P 2"], 0],
  [5, ["Wedge W Split", "Jack J"], 6],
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
    p.on("pageerror", (e) => {
      console.error(e.message);
      errors.push(e.message);
    });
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
    await click('[data-id="L"]');
    await click('[data-move="Lever L 1"]');
    await click('[data-id="L"]');
    await click('[data-move="Lever L 1"]');
    assert.equal(await p.locator("#edits button").count(), 0);
    for (const [j, [i, plan, score]] of examples.entries()) {
      await click("#levels");
      await click('[data-level="' + i + '"]');
      await click("#reset");
      if (j < 6) await shot(j + "empty");
      for (const a of plan) {
        await click('[data-id="' + a.split(" ")[1] + '"]');
        if (j === 0) await shot("inspect");
        await click('[data-move="' + a + '"]');
      }
      if (j === 15)
        assert.deepEqual(
          await p
            .locator("#timeline button")
            .evaluateAll((a) => a.map((q) => q.dataset.pin)),
          ["N", "B", "A", "C"],
        );
      assert(
        await p.evaluate(
          () =>
            document.querySelector("#release").getBoundingClientRect().bottom <=
            innerHeight,
        ),
      );
      await shot(j + "plan");
      await click("#release");
      if (j === 0) await click("#speed");
      else await click("#skip");
      await p.waitForSelector("#inspect", { timeout: 9000 });
      assert.equal(parseInt(await p.textContent("article h2")), score);
      if (j === 5) {
        await shot("score");
        await click("#next");
        assert.match(await p.textContent('[data-level="5"]'), /★/);
        await click("#back");
        await click("#results");
      }
      await click("#inspect");
      await shot(j + "end");
      await click("#results");
      await click("#retry");
      assert.equal(await p.locator("#edits button").count(), plan.length);
      if (plan.length) await click("#edits button:first-child");
      console.log(engine.name(), j, score);
    }
    await click("#reset");
    assert.equal(await p.locator("#edits button").count(), 0);
    await click("#levels");
    await click('[data-level="2"]');
    await click("#reset");
    await click('[data-pin="L"]');
    await click('[data-move="Lever L 2"]');
    await click('[data-id="L"]');
    await click('[data-move="Lever L 3"]');
    assert.equal(await p.locator("#edits button").count(), 1);
    await click("#numbers");
    assert.match(await p.textContent("article"), /PART INSPECTOR/);
    await click("#back");
    await p.reload();
    await p.waitForSelector("#scene canvas");
    await click("#levels");
    assert.equal(
      await p.locator("[data-level]").filter({ hasText: "★" }).count(),
      6,
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
