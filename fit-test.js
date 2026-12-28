import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const p = await browser.newPage({ isMobile: true, hasTouch: true });
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [375, 720],
    [375, 667],
    [375, 812],
    [390, 844],
    [414, 896],
    [430, 932],
    [412, 750],
    [400, 760],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto(new URL("./dist/index.html", import.meta.url).href);
    await p.waitForSelector("#scene canvas");
    await p.waitForTimeout(250);
    const fit = await p.evaluate(() => {
      const rect = document.querySelector("main").getBoundingClientRect();
      return [rect.left, rect.top, rect.right, rect.bottom].map(Math.round);
    });
    console.log(width, height, fit);
    assert(
      fit[0] >= -1 &&
        fit[1] >= -1 &&
        fit[2] <= width + 1 &&
        fit[3] <= height + 1,
    );
  }
} finally {
  await browser.close();
}
