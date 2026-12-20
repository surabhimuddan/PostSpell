import LZ from "lz-string";
const icons: Record<string, string> = {
  Fir: '<path fill="#824325" d="M46 70h8v26h-8z"/><path fill="#146052" d="M50 6 26 43h9L15 65h12L7 87h86L73 65h12L65 43h9Z"/><path fill="none" stroke="#ffdc89" stroke-width="3" d="M29 44Q50 55 71 44M20 66Q50 80 80 66"/><path fill="#ffd054" d="M50 0l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1Z"/><g fill="#ef5341"><circle cx="44" cy="38" r="4"/><circle cx="60" cy="60" r="4"/><circle cx="33" cy="76" r="4"/></g>',
  Gift: '<path fill="#af273b" d="M14 40h72v52H14z"/><path fill="#e64b45" d="M9 30h82v18H9z"/><path stroke="#ffd678" stroke-width="9" fill="none" d="M50 92V32C0 30 28 -10 50 32 72 -10 100 30 50 32"/>',
  Moon: '<path fill="#ffda77" d="M64 4A46 46 0 1 0 96 64A40 40 0 0 1 64 4"/>',
  Star: '<path fill="#ffd666" d="M50 2 62 36 99 37 69 59 80 96 50 74 20 96 31 59 1 37 38 36Z"/>',
  Snowman:
    '<g fill="ivory"><circle cx="50" cy="68" r="31"/><circle cx="50" cy="30" r="21"/></g><path stroke="#b23339" stroke-width="9" d="M29 46h42"/><path d="M30 19h40M38 11h24M43 30h2m10 0h2M49 62h3m-3 13h3" stroke="#16233a" stroke-width="6"/>',
};
export const library = Object.fromEntries(
  Object.entries(icons).map(([name, path]) => [
    name,
    "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
          path +
          "</svg>",
      ),
  ]),
);
export const backgrounds = [
  "url(/night.png)",
  "radial-gradient(circle at top,#45877a,#082f30)",
  "linear-gradient(#55102b,#bc4942)",
  "linear-gradient(#765799,#f1bda5)",
  "url(/theatre.png)",
];
export const tables = [
  ["Walnut", "radial-gradient(ellipse,#ffda901a,#17090499),url(/walnut.svg)"],
  ["Midnight", "radial-gradient(#344978,#060e26)"],
  ["Pine", "radial-gradient(#397069,#051f20)"],
  ["Rose", "radial-gradient(#ffdfd5,#ad7976)"],
  ["Starry", "linear-gradient(#0005,#0008),url(/night.png)"],
];
export const shapes = ["Rectangle", "Arch", "Oval"];
export const piece = (src: string, x = 50, y = 55, size = 22) => ({
  src,
  x,
  y,
  size,
  secret: "",
  angle: 0,
});
export const sample = {
  table: 0,
  background: 4,
  shape: 0,
  color: 0,
  weather: 1,
  title: "A Christmas wish",
  speed: 1,
  note: "Merry Christmas!",
  from: "With love, Alex",
  items: [
    piece("Moon", 50, 36, 14),
    piece("Fir", 29, 63, 34),
    piece("Snowman", 67, 65, 28),
    {
      ...piece("Gift", 47, 78, 19),
      secret: "My favourite gift is time with you.",
    },
  ],
};
export type Card = typeof sample;
export const source = (src: string) => library[src] ?? src;
export function link(card: Card) {
  return (
    location.origin +
    "/#open=" +
    LZ.compressToEncodedURIComponent(JSON.stringify(card))
  );
}
export function readCard(): Card | false | null {
  if (!location.hash.startsWith("#open=")) return null;
  try {
    if (location.hash.length > 12000) return false;
    const c: Card = JSON.parse(
      LZ.decompressFromEncodedURIComponent(location.hash.slice(6)),
    );
    c.title ??= "A Christmas wish";
    c.speed ??= 1;
    c.color ??= 0;
    c.weather ??= 1;
    if (
      typeof c.title !== "string" ||
      c.title.length > 36 ||
      ![0, 1, 2, 3].includes(c.color) ||
      ![0, 1, 2].includes(c.weather) ||
      ![0.65, 1, 1.5].includes(c.speed)
    )
      return false;
    if (
      !tables[(c.table ??= 0)] ||
      !backgrounds[c.background] ||
      !shapes[c.shape] ||
      typeof c.note !== "string" ||
      typeof c.from !== "string" ||
      c.note.length > 48 ||
      c.from.length > 26 ||
      c.items.length > 24 ||
      !c.items.every(
        (i) =>
          typeof (i.secret ??= "") === "string" &&
          i.secret.length <= 130 &&
          Object.hasOwn(library, i.src) &&
          [i.x, i.y, i.angle, i.size].every(Number.isFinite) &&
          i.size <= 70,
      )
    )
      return false;
    return c;
  } catch {
    return false;
  }
}
export async function photo(file: File) {
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 720 / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.8);
}
