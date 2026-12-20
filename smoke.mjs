import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 5180 } });
const browser = await chromium.launch({ channel: "chrome" });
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
    await p.click("img[alt=Star]");
    await p.click("text=Preview");
    await p.click(".cover");
    await p.waitForTimeout(1700);
    await p.screenshot({ path: "open" + width + ".local.jpg" });
    await p.click(".exit");
    await p.click("text=Share");
    await p.goto(await p.inputValue(".share input"));
    await p.reload();
    await p.click(".cover");
    console.log(width, await p.locator(".piece").count());
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
