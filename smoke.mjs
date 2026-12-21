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
const base = process.env.TEST_SITE || "http://127.0.0.1:5180/";
const expect = (ok, what) => {
  if (!ok) throw Error(what);
};

try {
  for (const width of [1366, 390]) {
    const phone = width < 600;
    const p = await browser.newPage({
      viewport: { width, height: 840 },
      hasTouch: phone,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(25000);
    const errors = [];
    p.on(
      "pageerror",
      (e) => (console.error(e.message), errors.push(e.message)),
    );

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
      await p
        .locator(".rail")
        .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      "Toolbar overflow",
    );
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
    const items = async () => {
      await p.waitForTimeout(1500);
      return p.evaluate(
        () =>
          JSON.parse(localStorage.getItem("postspell-draft-v2")).items.length -
          1,
      );
    }; // built-in gift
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
    const file = p.waitForEvent("filechooser");
    await p.click(".sheet .frames button >> text=Polaroid");
    await (await file).setFiles("docs/theatre.jpg");
    await p.fill(".inspector input[maxlength='30']", "Our night out");

    // Presents: hide one with a message.
    await p.click(".rail button >> text=Presents");
    await p.click(".sheet .wraps button >> nth=0");
    await p.fill(".inspector textarea", "Look under the tree");
    await p.click("[aria-label=Deselect]");

    // Words: a phrase and the letter.
    await p.click(".rail button >> text=Words");
    await p.click(".sheet .pills button >> text=Happy Birthday");
    await p.click("[aria-label=Deselect]");
    await p.fill('.sheet input[maxlength="40"]', "Happy birthday, Mira!");
    await p.fill(
      ".letterInput",
      "Dear Mira,\nHere’s to more trips to the theatre together.\nLove, Ren",
    );
    await p.waitForTimeout(800);
    expect((await items()) === 4, "Expected 4 things on the card");
    await p.screenshot({ path: "studio" + width + ".local.jpg" });

    // Send: include the compressed picture.
    await p.click(".bar .berry");
    await p.getByText("Include pictures", { exact: true }).click();
    const url = await p.inputValue("[aria-label='Card link']");
    expect(url.includes("#s="), "No share link");
    expect(
      /Small pictures included/.test(await p.textContent(".share")),
      "No note about photos",
    );

    // Open the link as the receiver: unfold, hunt the present, read it.
    const r = await browser.newPage({
      viewport: { width, height: 840 },
      hasTouch: phone,
    });
    r.setDefaultTimeout(25000);
    r.on(
      "pageerror",
      (e) => (console.error(e.message), errors.push(e.message)),
    );
    await r.goto(url);
    await r.emulateMedia({ reducedMotion: "reduce" });
    await r.click(".openBook", { timeout: 22000 });
    await r.waitForSelector(".orbitBar");
    await r.waitForTimeout(1000);
    expect(url.includes("~"), "No picture payload");
    console.log("picture URL length", url.length);
    await r.screenshot({ path: "open" + width + ".local.jpg" });
    await r.click(".bookTools button:has-text('Letter')");
    expect(
      (await r.textContent(".letterNote")).includes("Dear Mira"),
      "Letter missing",
    );
    await r.click("[aria-label='Close letter']");
    const scale = Math.min(width / 12.62, 840 / 10.6);
    await r.mouse.click(width / 2 - 2.72 * scale, 420 + 1.09 * scale);
    await r.waitForSelector(".letterNote", { timeout: 7500 });
    expect(
      (await r.textContent(".letterNote")).includes("biggest slice"),
      "Gift missing",
    );
    await r.click("[aria-label='Close letter']");
    await r.mouse.click(width / 2 + 0.985 * scale, 420 + 1.66 * scale);
    await r.waitForSelector(".letterNote", { timeout: 4000 });
    expect(
      (await r.textContent(".letterNote")).includes("Look under the tree"),
      "Custom gift missing",
    );
    expect(
      (await r.textContent(".bookTools small")).includes("2 of 2"),
      "Gift count",
    );
    await r.close();
    await p.click(".bar .berry");
    await p.getByText("Short link without pictures", { exact: true }).click();
    const short = await p.inputValue('[aria-label="Card link"]');
    expect(
      !short.includes("~") && short.length < url.length,
      "Short link includes pictures",
    );
    // The draft survives a reload.
    await p.reload();
    await p.waitForSelector(".templates button");
    expect(
      (await option("Walkers").getAttribute("aria-pressed")) === "false",
      "Toggle lost",
    );
    await p.click(".rail button >> text=Stickers");
    await p.waitForSelector(".fit canvas");
    expect((await items()) === 4, "Draft was not kept");

    expect(!errors.length, errors.join("\n"));
    console.log(width + "px ok");
    await p.close();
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
