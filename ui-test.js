import { webkit, firefox } from "playwright";
import { levels } from "./levels.js";
import { plans } from "./solutions.js";
import { build, marker, choices } from "./sim.js";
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
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(new URL("./dist/index.html", import.meta.url).href);
    await p.waitForSelector("#scene canvas");
    const click = async (selector) =>
      mobile ? p.tap(selector) : p.click(selector);
    const rect = await p.locator("#scene").boundingBox();
    const tap = async (pt) => {
      const x = rect.x + (pt.x * rect.width) / 400,
        y = rect.y + (pt.y * rect.height) / 480;
      if (mobile) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    async function shot(name) {
      if (mobile && process.env.SHOTS) {
        await p.waitForTimeout(220);
        await p.screenshot({ path: "/tmp/" + name + ".png" });
      }
    }
    await shot("first");
    await click('[data-key="Airbag"]');
    await tap(marker(build(levels[0]).points[0]));
    await click('[aria-label="Remove Airbag"]');
    await click("#undo");
    await tap({ x: 34, y: 301 });
    await click("#remove");
    await click("#levels");
    await click('[data-level="1"]');
    await click('[data-key="Balloons"]');
    const eye = build(levels[1]).mounts[0];
    await tap(eye);
    await tap(eye);
    await tap({ x: eye.x + 13, y: eye.y - 57 });
    await click("#remove");
    await click("#undo");
    await click('[aria-label="Remove Balloons"]');
    await click("#levels");
    await click('[data-level="0"]');
    await click("#help");
    await click("article button");
    await click("#levels");
    await shot("levels");
    await click("#back");
    for (const [i, list] of plans.entries()) {
      const scene = build(levels[i]);
      if (i === 6) await shot("late");
      for (const [j, plan] of list.entries()) {
        assert(await p.isDisabled("#release"));
        for (const [k, a, b, t] of plan) {
          await click('[data-key="' + k + '"]');
          const nodes = choices(scene, k);
          await tap(marker(nodes[a]));
          if (k === "Rope") await tap(scene.hooks[b]);
          if (["Bags", "Balloons"].includes(k)) await tap(nodes[b]);
          if (k === "Pop") {
            if (b !== -1) await click("#options button:first-child");
            for (let u = 90; u !== t; u = u === 270 ? 30 : u + 60)
              await click("#options button:last-child");
            if (!j) await shot("pop" + i);
          }
          if (["Spring", "Pop"].includes(k)) await click("#confirm");
        }
        if (!j && i === 0) await shot("slots");
        await click("#release");
        if (i === 0 && !j) await click("#speed");
        else await click("#skip");
        await p.waitForSelector("#next");
        const label = await p.innerText("article h2");
        console.log(engine.name(), i + 1, j, label);
        assert.equal(
          label,
          scene.pips.length + " of " + scene.pips.length + " Pips saved",
        );
        if (i === 6) await shot("result");
        await click("#inspect");
        await click("#results");
        await click(j === list.length - 1 ? "#next" : "#retry");
        if (j !== list.length - 1) {
          assert(await p.isEnabled("#release"));
          await click("#reset");
        }
      }
    }
    await p.setViewportSize({ width: 375, height: 667 });
    await click("#levels");
    await click('[data-level="7"]');
    await click('[data-key="Pop"]');
    await shot("short");
    await click("#remove");
    await click("#reset");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
