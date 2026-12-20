import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 5180 } });
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" },
);
try {
  for (const width of [1366, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 840 } });
    p.setDefaultTimeout(5000);
    p.on("pageerror", console.error);
    await p.goto("http://127.0.0.1:5180/");
    await p.waitForSelector(".hero");
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: width + ".local.jpg" });
    await p.click(".hero .gold");
    await p.click("[aria-label='Pine tabletop']");
    await p.click(".rail >> text=Stickers");
    await p.click(".tray img[alt=Star]");
    await p.click(".tray img[alt=Star]");
    await p.click(".layers li >> nth=1");
    await p.locator(".inspector input[type=range]").first().press("ArrowRight");
    await p.locator(".inspector input[type=range]").last().press("ArrowRight");
    await p.screenshot({ path: "editor" + width + ".local.jpg" });
    await p.click("[aria-label='Delete cutout']");
    if ((await p.locator(".piece").count()) !== 5) throw Error("Delete failed");
    await p.click(".piece:last-child");
    await p.locator(".inspector input[type=range]").first().press("ArrowRight");
    await p.locator(".inspector input[type=range]").last().press("ArrowRight");
    await p.click(".bar [aria-label=Preview]");
    await p.click(".cover");
    await p.waitForSelector(".tools");
    await p.waitForTimeout(1950);
    await p.screenshot({ path: "mid" + width + ".local.jpg" });
    await p.waitForSelector(".surprise");
    await p.screenshot({ path: "open" + width + ".local.jpg" });
    await p.click(".surprise");
    await p.click("[aria-label='Close note']");
    await p.click("text=Fold up");
    await p.waitForSelector(".cover:enabled", { timeout: 12000 });
    await p.screenshot({ path: "cover" + width + ".local.jpg" });
    await p.click(".cover");
    await p.waitForSelector(".tools");
    await p.locator(".tools input").press("End");
    await p.waitForSelector(".surprise");
    await p.click(".exit");
    await p.click(".bar >> text=Share");
    await p.goto(await p.inputValue(".share input"));
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    await p.click(".cover");
    await p.waitForSelector(".surprise");
    if (
      !(await p.locator(".piece").last().getAttribute("style")).includes(
        "23%",
      ) ||
      !(await p.locator(".viewer").getAttribute("style")).includes(
        "57, 112, 105",
      )
    )
      throw Error("Share mismatch");
    console.log(width, await p.locator(".piece").count());
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
