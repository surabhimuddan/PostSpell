import { createServer } from "vite";
import assert from "node:assert/strict";
import LZ from "lz-string";
const server = await createServer({
  optimizeDeps: { noDiscovery: true, include: [] },
  cacheDir: "node_modules/.link-test",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { templates, link, readCard } =
    await server.ssrLoadModule("/src/card.ts");
  globalThis.location = { origin: "https://post-spell.vercel.app", hash: "" };
  for (let i = 0; i < 31; i++) {
    location.hash = "#s=" + i.toString(36);
    assert.ok(readCard(), "snapshot " + i);
  }
  let max = 0;
  for (const { name, card } of templates) {
    const edited = {
      ...card,
      title: "Ren 🌷",
      inside: "Happy birthday!\nLove, R",
      cover: 3,
      life: card.structure % 8,
      coverFont: 1,
      items: card.items.slice().reverse(),
    };
    for (const data of [card, edited]) {
      const url = link(data);
      max = Math.max(max, url.length);
      location.hash = new URL(url).hash;
      assert.deepEqual(readCard(), data, name + " short link");
      location.hash =
        "#open=" + LZ.compressToEncodedURIComponent(JSON.stringify(data));
      assert.deepEqual(readCard(), data, name + " original format");
    }
  }
  console.log(
    templates.length,
    "templates x 2 variants x 2 formats passed. Max short URL length",
    max,
  );
} finally {
  await server.close();
}
