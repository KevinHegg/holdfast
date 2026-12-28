// A small phone run with the timeline digits hidden and no inspector.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const p = await browser.newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  await p.waitForSelector("#scene canvas");
  await p.addStyleTag({
    content: "#timeline small, #numbers, #time {visibility:hidden!important}",
  });
  const tap = (sel) => p.tap(sel);
  const shot = async (name) => {
    if (process.env.SHOTS) {
      await p.waitForTimeout(190);
      await p.screenshot({ path: "/tmp/small-" + name + ".png" });
    }
  };
  const plans = [
    ["Even arms"],
    ["Twin lines"],
    ["Pulley", "Triple lines", "@L", "Long arm"],
    ["#crank", "Turn jack — 1 change", "@A", "Delay A"],
    ["Route", "Steep", "@N", "Cushion N"],
    ["Wedge", "Split", "@P", "Triple lines"],
  ];
  for (const [i, actions] of plans.entries()) {
    for (const action of actions) {
      if (action === "#crank") {
        const area = await p.locator("#board").boundingBox();
        await p.touchscreen.tap(
          area.x + (area.width * 210) / 400,
          area.y + (area.height * (386 - 49)) / 400,
        );
      } else if (action.startsWith("@"))
        await tap('[data-id="' + action.slice(1) + '"]');
      else await p.locator("#verbs").getByText(action, { exact: true }).tap();
      if (action === "Turn jack — 1 change") await shot("turned");
      if (action === "#crank") await shot("idle");
    }
    await shot(i);
    assert(
      await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#verbs button,#release,#edits button,#story",
          ),
        ].every((b) => {
          const r = b.getBoundingClientRect();
          return (
            r.x >= 0 &&
            r.right <= innerWidth + 0.1 &&
            r.bottom <= innerHeight + 0.1 &&
            b.scrollWidth <= b.clientWidth + 1
          );
        }),
      ),
      "Control overflow at " + i,
    );
    await tap("#release");
    if (i === 3 || i === 4) {
      await p.waitForTimeout(1100);
      await shot("live" + i);
    }
    await tap("#skip");
    await p.waitForSelector("#next");
    assert.equal(await p.locator("#flock").getByText("Cracked").count(), 0);
    await tap("#next");
  }
  assert.equal(
    await p.locator("[data-level]").filter({ hasText: "★★★" }).count(),
    6,
  );
  assert.deepEqual(errors, []);
  console.log(
    "All levels cleared using pictorial choices, no Details or fuse numbers, 320×568.",
  );
} finally {
  await browser.close();
}
