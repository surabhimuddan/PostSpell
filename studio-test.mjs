import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1240, height: 820 },
    reducedMotion: "reduce",
    deviceScaleFactor: 0.7,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto("http://127.0.0.1:5197/#studio");
  await p.waitForSelector(".worldCanvas canvas");
  assert.equal(await p.locator(".shapes,.coverDemo,.fit .card").count(), 0);
  const templates = p.locator(".templates button");
  for (let i = 0; i < 10; i++) {
    const btn = templates.nth(i);
    await btn.click();
    await p.waitForFunction(
      (i) =>
        JSON.parse(localStorage.getItem("postspell-draft-v2") || "{}")
          .structure === i,
      i,
    );
    await p.waitForTimeout(400);
    assert.equal(await p.locator(".worldCanvas canvas").count(), 1);
    assert.equal(
      await p.getByRole("button", { name: "Koi", exact: true }).count(),
      [0, 3, 5].includes(i) ? 1 : 0,
    );
    console.log(await btn.textContent());
  }
  const bounds = await p.locator(".worldCanvas").boundingBox();
  const scale = Math.min(bounds.width / 12.62, bounds.height / 10.6);
  const x = bounds.x + bounds.width / 2 - 2.72 * scale,
    y = bounds.y + bounds.height / 2 + 1.09 * scale;
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + 70, y + 14, { steps: 6 });
  await p.mouse.up();
  await p.waitForSelector(".inspector textarea", { timeout: 8000 });
  await p.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("postspell-draft-v2")).items[0].x !== 25,
    null,
    { timeout: 5000 },
  );
  await p.fill(".inspector textarea", "A secret from the garden");
  await p.click('[aria-label="Deselect"]');
  await p.click(".rail button >> text=Finish");
  await p.click('[aria-label="Midnight table"]');
  await p.click(".sheet button >> text=Quick");
  await p.click(".sheet button >> text=Watch it unfold");
  await p.click(".openBook");
  await p.waitForSelector(".orbitBar");
  await p.waitForTimeout(700);
  await p.screenshot({ path: "garden.local.jpg" });
  await p.click(".exit");
  await p.waitForSelector(".worldCanvas canvas");
  assert.deepEqual(errors, []);
  console.log(
    "All ten scenes, drag, custom gift, finish, preview and return passed",
  );
} finally {
  await b.close();
  server.httpServer.close();
}
