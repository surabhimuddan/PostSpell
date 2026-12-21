import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5189 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 1120, height: 830 },
    deviceScaleFactor: 0.7,
  });
  p.setDefaultTimeout(25000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:5189/");
  await p.click(".hero .paperBtn.big");
  await p.click(".openBook");
  const slider = p.getByRole("slider");
  await slider.waitFor();
  await slider.evaluate((el) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(el, "560");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await p.waitForTimeout(800);
  assert.equal(await slider.inputValue(), "560");
  await p.screenshot({ path: "half.local.jpg" });
  await p.getByRole("button", { name: "Open", exact: true }).click();
  await p.getByText("Fold up", { exact: true }).waitFor();
  await p.waitForTimeout(500);
  await p.screenshot({ path: "opened.local.jpg" });
  await p.getByText("Letter", { exact: true }).click();
  await p.click('[aria-label="Close letter"]');
  await p.getByText("Fold up", { exact: true }).click();
  await p.waitForSelector(".openBook");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.click(".openBook");
  await p.getByText("Fold up", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log("Halfway, open, letter, fold, reduced-motion reopen passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
