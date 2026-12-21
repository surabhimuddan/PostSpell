import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5184 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1350, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: 850 },
      deviceScaleFactor: width > 500 ? 0.62 : 1,
      hasTouch: width === 390,
    });
    p.setDefaultTimeout(30000);
    p.on("pageerror", (e) => console.error(e.message));
    const button = async (label) =>
      p.getByRole("button", { name: label, exact: true }).first().click();
    const tab = async (label) =>
      p.locator(".rail button").filter({ hasText: label }).click();
    await p.goto("http://127.0.0.1:5184");
    await p.click(".hero .berry");
    await p
      .locator(".templates button")
      .filter({
        hasText: width === 390 ? "Ribbon & roses" : "Birthday in a box",
      })
      .click();
    await button("Send");
    let url = await p.inputValue(".share input");
    console.log(width, "template url length", url.length);
    await tab("Cover");
    await p.locator('.sheet input[maxlength="40"]').fill("For Ren");
    await button("Stargazer");
    await p.screenshot({ path: "cover-ed" + width + ".local.jpg" });
    await tab("Stickers");
    await p.locator(".tray button").nth(4).click();
    await tab("Layers");
    await p
      .locator('.stackRow button[aria-label="Bring forward"]:enabled')
      .first()
      .click();
    await p.screenshot({ path: "layers" + width + ".local.jpg" });
    await button("Send");
    url = await p.inputValue(".share input");
    console.log("edit link", url.length);
    const q = await browser.newPage({
      viewport: { width, height: 850 },
      deviceScaleFactor: width > 500 ? 0.62 : 1,
    });
    q.on("pageerror", (e) => console.error(e.message));
    await q.goto(url);
    await q
      .getByText("For Ren", { exact: true })
      .first()
      .waitFor({ timeout: 22000 });
    await q.click(".front", { timeout: 18000 });
    await q.waitForSelector(".orbitBar", { timeout: 22000 });
    await q.waitForTimeout(650);
    await q.locator(".bookTools input").press("End");
    await q.screenshot({ path: "scene" + width + ".local.jpg" });
    await q.mouse.move(width / 2, 400);
    await q.mouse.down();
    await q.mouse.move(width / 2 + 96, 445, { steps: 9 });
    await q.mouse.up();
    await q.screenshot({ path: "turn" + width + ".local.jpg" });
    await q.click('[aria-label="Zoom in"]');
    await q.close();
    await tab("Photos");
    const file = p.waitForEvent("filechooser");
    await p.locator(".sheet .frames button").nth(1).click();
    await (await file).setFiles("public/Fir.png");
    await p.waitForSelector(' .inspector input[maxlength="30"]');
    await p.close();
    console.log("passed", width);
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
