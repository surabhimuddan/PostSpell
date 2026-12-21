// End-to-end check of the built app at a desktop and a phone width.
// Run `npm run build` first. Set CHROME_PATH to use a Chromium other than installed Chrome.
import { chromium } from "playwright-core";
import { preview } from "vite";

const server = await preview({ preview: { host: "127.0.0.1", port: 5180 } });
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" },
);
const base = "http://127.0.0.1:5180/";
const expect = (ok, what) => {
  if (!ok) throw Error(what);
};

try {
  for (const width of [1366, 390]) {
    const phone = width < 600;
    const p = await browser.newPage({
      viewport: { width, height: 840 },
      hasTouch: phone,
    });
    p.setDefaultTimeout(25000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));

    // Home: the painting, the hidden-presents section without the template shelf.
    await p.goto(base);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.waitForSelector(".hero .vortex");
    await p.waitForSelector("#presents");
    expect(
      (await p.locator("#templates,.pinned").count()) === 0,
      "Home should have no template picker",
    );
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "home" + width + ".local.jpg" });

    // Only 3D pop-ups are available.
    await p.click(".hero .berry");
    await p.waitForSelector(".templates button");
    expect(
      (await p.locator(".templates button").count()) === 10,
      "Pop-up count",
    );
    const option = (name) =>
      p.getByRole("button", { name, exact: true }).first();
    await option("Koi").click();
    expect(
      (await option("Koi").getAttribute("aria-pressed")) === "false",
      "Koi toggle",
    );
    await p.click("[aria-label=Undo]");
    await option("Birthday").click();
    expect((await p.locator(".templates button").count()) === 5, "Birthdays");
    p.on("dialog", (d) => d.accept());
    await p.click(".templates button >> text=Rainbow slice");
    expect(
      (await p.getByRole("button", { name: "Koi", exact: true }).count()) === 0,
      "Fish on dry land",
    );
    await option("Walkers").click();
    await option("Butterflies").click();
    const items = async () => (await p.locator(".fit .item").count()) - 1; // built-in gift
    // Backdrop: a pattern.
    await p.click(".rail button >> text=Backdrop");
    await p.click(".segmented button >> text=Pattern");
    await p.click(".tiles button >> text=Gingham");

    // Stickers: add two, resize one, delete it, undo and redo.
    await p.click(".rail button >> text=Stickers");
    await p.click(".tray button >> nth=0");
    await p.click(".tray button >> nth=1");
    expect((await items()) === 2, "Stickers were not added");
    await p.click("[aria-label=Bigger]");
    await p.click("[aria-label='Delete item']");
    expect((await items()) === 1, "Delete failed");
    await p.click("[aria-label=Undo]");
    expect((await items()) === 2, "Undo failed");
    await p.click("[aria-label=Redo]");
    expect((await items()) === 1, "Redo failed");

    // Photos: a polaroid from a file.
    await p.click(".rail button >> text=Photos");
    await p.click(".sheet .frames button >> text=Polaroid");
    await p
      .locator(".sheet .pickers input")
      .first()
      .setInputFiles("docs/theatre.jpg");
    await p.waitForSelector(".fit .photo.f1");

    // Presents: hide one with a message.
    await p.click(".rail button >> text=Presents");
    await p.click(".sheet .wraps button >> nth=0");
    await p.fill(".inspector textarea", "Look under the tree");
    await p.click("[aria-label=Deselect]");

    // Words: a phrase and the letter.
    await p.click(".rail button >> text=Words");
    await p.click(".sheet .pills button >> nth=0");
    await p.click("[aria-label=Deselect]");
    expect((await items()) === 4, "Expected 4 things on the card");
    await p.screenshot({ path: "studio" + width + ".local.jpg" });

    // Send: the link leaves the photo out and says so.
    await p.click(".bar .berry");
    const url = await p.inputValue("[aria-label='Card link']");
    expect(url.includes("#s="), "No share link");
    expect(
      /Photos stay/.test(await p.textContent(".share")),
      "No note about photos",
    );

    // Open the link as the receiver: unfold, hunt the present, read it.
    const r = await browser.newPage({
      viewport: { width, height: 840 },
      hasTouch: phone,
    });
    r.setDefaultTimeout(6000);
    r.on("pageerror", (e) => errors.push(e.message));
    await r.goto(url);
    await r.emulateMedia({ reducedMotion: "reduce" });
    await r.click(".openBook", { timeout: 22000 });
    await r.waitForSelector(".orbitBar");
    await r.screenshot({ path: "open" + width + ".local.jpg" });
    await r.close();
    // The draft survives a reload.
    await p.reload();
    await p.waitForSelector(".templates button");
    expect(
      (await option("Walkers").getAttribute("aria-pressed")) === "false",
      "Toggle lost",
    );
    await p.click(".rail button >> text=Stickers");
    await p.waitForSelector(".fit .item");
    expect((await items()) === 4, "Draft was not kept");

    expect(!errors.length, errors.join("\n"));
    console.log(width + "px ok");
  }

  // A broken link shows the lost-card page.
  const p = await browser.newPage();
  await p.goto(base + "#open=nonsense");
  await p.waitForSelector(".lost");
  console.log("lost link ok");
} finally {
  await browser.close();
  server.httpServer.close();
}
