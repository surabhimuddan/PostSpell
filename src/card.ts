import LZ from "lz-string";
export const library: Record<string, string> = Object.fromEntries(
  ["Fir", "Moon", "Gift", "Snowman", "Star", "Deer"].map((k) => [
    k,
    "/" + k + ".png",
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
  ["Walnut", "url(/desk.jpg)"],
  ["Midnight", "radial-gradient(#344978,#060e26)"],
  ["Pine", "radial-gradient(#397069,#051f20)"],
  ["Rose", "radial-gradient(#ffdfd5,#ad7976)"],
  ["Starry", "linear-gradient(#0005,#0008),url(/night.png)"],
];
export const shapes = ["Rectangle", "Arch", "Oval"];
export const backgroundNames = [
  "Village",
  "Forest",
  "Velvet",
  "Dusk",
  "Theatre",
];
export const themes = [
  {
    name: "Cozy Hearth",
    blurb: "Walnut desk, garnet binding, slow snowfall",
    style: { table: 0, background: 4, color: 0, weather: 1, speed: 0.65 },
  },
  {
    name: "Starlit Dream",
    blurb: "Painted sky, sapphire ink, fireflies",
    style: { table: 4, background: 0, color: 2, weather: 2, speed: 1 },
  },
  {
    name: "Frostbite",
    blurb: "Midnight table, icy village, snow",
    style: { table: 1, background: 0, color: 2, weather: 1, speed: 1 },
  },
  {
    name: "Wild Woods",
    blurb: "Pine table, forest glow, peacock ink",
    style: { table: 2, background: 1, color: 1, weather: 2, speed: 1 },
  },
  {
    name: "Sugarplum",
    blurb: "Rose table, dusk sky, plum ribbon",
    style: { table: 3, background: 3, color: 3, weather: 2, speed: 1.5 },
  },
];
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
    piece("Moon", 52, 36, 14),
    piece("Fir", 30, 65, 45),
    piece("Snowman", 70, 69, 36),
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
