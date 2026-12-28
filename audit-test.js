// Regression tests for the original playtest failures and attempt counters.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const p = await browser.newPage({
    viewport: { width: 375, height: 720 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(7000);
  await p.goto(new URL("./dist/index.html", import.meta.url).href);
  const tap = (s) => p.tap(s);
  const read = (s) => p.innerText(s);
  const set = async (move) => {
    await tap('[data-id="' + move.split(" ")[1] + '"]');
    await tap('[data-move="' + move + '"]');
    assert.doesNotMatch(
      await read("main"),
      /✓|✔|⚠|will crack|will break|too late|safe|saved|snapped|danger/i,
    );
    const mark = await p
      .locator("#verbs .active")
      .evaluate((b) => getComputedStyle(b, ":after").content);
    assert.equal(mark, "none");
  };
  const fire = async (score, expected, stars) => {
    await tap("#release");
    await tap("#skip");
    await p.waitForSelector("#cause");
    assert.equal(parseInt(await read("article h2")), score);
    assert.match(await read("#cause"), expected);
    assert.equal((await read("#record")).split("★").length - 1, stars);
    assert.equal(await p.locator("details").evaluate((b) => b.open), false);
  };
  await p.waitForSelector("#scene canvas");
  await set("Lever L 2");
  await fire(0, /roof/, 0);
  await tap("#retry");
  assert.match(await read("#time"), /1$/);
  await set("Lever L 1");
  await fire(4, /bounced/, 2);
  await tap("#inspect");
  await tap("#levels");
  await tap('[data-level="4"]');
  await set("Cart R Near");
  await set("Ramp R 36");
  assert.match(await read("#hint"), /choose one/);
  assert.equal(await p.locator("#edits button").count(), 1);
  await set("Cushion F");
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/testpad.png" });
  await fire(0, /passenger/, 0);
  await tap("#retry");
  await p.reload();
  await p.waitForSelector("#scene canvas");
  await tap("#levels");
  await tap('[data-level="4"]');
  assert.match(await read("#time"), /3$/);
  assert.equal(await p.locator("#edits button").count(), 2);
  await set("Brace F");
  await fire(4, /straps/, 1);
  assert.match(await read("#record"), /4 plan changes · 2 firings/);
  await tap("#inspect");
  await tap("#levels");
  await tap('[data-level="3"]');
  await set("Jack J");
  assert.match(await read("#edits"), /Jack on/);
  assert.match(await read("#timeline"), /A.*Jack/s);
  await set("Delay A");
  assert.match(await read("#timeline"), /Jack.*A/s);
  await fire(5, /jack was up/, 3);
  console.log(
    "Roof, dock, jack, persistence, counters, stars and route swaps passed.",
  );
} finally {
  await browser.close();
}
