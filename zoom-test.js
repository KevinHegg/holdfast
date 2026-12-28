import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await page.goto(new URL("./dist/index.html", import.meta.url).href);
  await page.waitForSelector("#scene canvas");
  const client = await page.context().newCDPSession(page);
  async function pinch(outward) {
    const points = (r) =>
      [1, -1].map((s, i) => ({ x: 195 + s * r, y: 300, id: i }));
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: points(outward ? 35 : 125),
    });
    for (let j = 1; j <= 10; j++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: points(outward ? 35 + j * 9 : 125 - j * 9),
      });
      await page.waitForTimeout(25);
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await page.waitForTimeout(300);
    return page.evaluate(() => visualViewport.scale);
  }
  await page.tap('[data-action="Brace"]');
  const scale = await pinch(true);
  console.log("Zoomed", scale);
  assert(scale > 1.5);
  await page.waitForSelector("#fit", { timeout: 2500 });
  await page.tap("#fit");
  await page.waitForTimeout(250);
  assert(
    await page.evaluate(() => {
      const r = document.querySelector("main").getBoundingClientRect(),
        v = visualViewport;
      return (
        r.top >= v.offsetTop - 1 &&
        r.bottom <= v.offsetTop + v.height + 1 &&
        r.left >= v.offsetLeft - 1 &&
        r.right <= v.offsetLeft + v.width + 1
      );
    }),
  );
  const z = await pinch(false);
  console.log("Restored", z);
  assert(z < 1.02);
  assert.equal(await page.locator("#edits button").count(), 0);
} finally {
  await browser.close();
}
