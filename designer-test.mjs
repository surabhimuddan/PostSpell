import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5181 } });
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" },
);
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 0.6,
  });
  p.setDefaultTimeout(10000);
  await p.goto("http://127.0.0.1:5181/");
  assert.equal(await p.locator(".motion").count(), 0);
  await p.click(".hero .gold");
  await p.click(".rail >> text=Magic");
  await p.waitForSelector(".designer");
  console.log(
    "Local model",
    await p.evaluate(async () => globalThis.LanguageModel?.availability()),
  );
  await p.screenshot({ path: "studio.local.jpg" });
  const ask = async (text) => {
    await p.fill("textarea", text);
    await p.click(".designer .gold");
    await p.waitForFunction(
      () =>
        !document.querySelector(".designer .gold") ||
        document.querySelector(".designer .gold").textContent.includes("Apply"),
    );
  };

  await p.getByText("5 of 5 left").waitFor();
  await ask("Add a deer on the right");
  await p.waitForSelector(".piece img[alt=Deer]");
  await p.getByText("Undo", { exact: true }).click();
  assert.equal(await p.locator(".piece").count(), 4);
  await ask("Add 3 stars");
  assert.equal(await p.locator(".piece").count(), 7);
  await ask('Title "For Mia"');
  await ask("Move the moon left");
  await ask("Fireflies and plum binding");
  await p.reload();
  await p.click(".rail >> text=Magic");
  await p.getByText("0 of 5 left").waitFor();
  assert(await p.isDisabled("textarea"));
  await p.click(".rail >> text=Stickers");
  await p.click(".tray img[alt=Deer]");
  assert.equal(await p.locator(".piece").count(), 8);
  await p.click(".bar [aria-label=Preview]");
  await p.getByText("For Mia", { exact: true }).waitFor();
  await p.click(".exit");
  await p.click('[aria-label="Done editing"]');
  await p.click(".rail >> text=Magic");
  p.once("dialog", (d) => d.accept());
  await p.click("text=Start a new card");
  await p.getByText("5 of 5 left").waitFor();
  await p.click(".bar [aria-label=Preview]");
  await p.waitForTimeout(500);
  await p.screenshot({ path: "front.local.jpg" });
  await p.click(".cover");
  await p.waitForSelector(".surprise");
  await p.screenshot({ path: "final.local.jpg" });
  console.log("quota and draft passed");
  const mock = await browser.newPage();
  await mock.addInitScript(() =>
    Object.defineProperty(window, "LanguageModel", {
      value: {
        availability: async () => "available",
        create: async () => ({
          prompt: async () => 'title "A winter tale", add 2 stars',
          destroy() {},
        }),
      },
    }),
  );
  await mock.goto("http://127.0.0.1:5181/#studio");
  await mock.click(".rail >> text=Magic");
  await mock.fill("textarea", "Please surprise me");
  await mock.click(".designer .gold");
  await mock.getByText(/On-device AI · Updated/).waitFor({ timeout: 4000 });
  assert.equal(await mock.locator(".piece").count(), 6);
  console.log("Mock AI integration passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
