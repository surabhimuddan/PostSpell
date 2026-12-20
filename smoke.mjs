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
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));

    // Home: the painting, the hidden-presents section and the template shelf.
    await p.goto(base);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.waitForSelector(".hero .vortex");
    await p.waitForSelector("#presents");
    expect(
      (await p.locator(".shelf .pinned").count()) >= 7,
      "Template shelf is short",
    );
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "home" + width + ".local.jpg" });

    // Studio from a blank square card.
    await p.click(".hero .berry");
    await p.click(".templates button >> text=Blank square");
    const items = () => p.locator(".canvas .item").count();
    expect((await items()) === 0, "Blank card is not empty");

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
    await p.waitForSelector(".canvas .photo.f1");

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
    expect(url.includes("#open="), "No share link");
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
    await r.click(".cover .front");
    await r.waitForSelector(".tools .hunt");
    await r.waitForTimeout(3500);
    expect(
      (await r.textContent(".hunt")).includes("0 of 1"),
      "Hunt counter is wrong",
    );
    expect(
      (await r.locator(".plane .photo").count()) === 0,
      "Photo leaked into the link",
    );
    await r.screenshot({ path: "open" + width + ".local.jpg" });
    await r.locator(".plane .k-gift").dispatchEvent("click");
    await r.waitForSelector(".giftNote");
    expect(
      (await r.textContent(".giftNote")).includes("Look under the tree"),
      "Wrong message",
    );
    await r.click("[aria-label='Close note']");
    expect(
      (await r.textContent(".hunt")).includes("All found"),
      "Present not counted",
    );
    await r.click(".tools >> text=Fold up");

    // The draft survives a reload.
    await p.reload();
    await p.waitForSelector(".canvas .item");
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
