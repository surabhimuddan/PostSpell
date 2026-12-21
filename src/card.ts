import stampBases from "./stamps-v1.json";
import LZ from "lz-string";
import {
  isSticker,
  wraps,
  textures,
  patterns,
  scenes,
  grain,
  windowShapes,
} from "./art";

export type Kind = "sticker" | "photo" | "gift" | "text";
export type Layer = {
  kind: Kind;
  /** Sticker id, photo data URL, wrapping paper id, or the words themselves. */
  src: string;
  x: number;
  y: number;
  /** Width in % of the card (font size for text). */
  size: number;
  angle: number;
  /** 0 = back wall … 3 = pops out in front. */
  depth: number;
  tint?: string;
  /** Hidden message inside a present. */
  secret?: string;
  /** Photo frame. */
  frame?: number;
  caption?: string;
  /** Extra photos for a film strip. */
  more?: string[];
  font?: number;
  flip?: boolean;
};
export type Card = {
  v: 2;
  trim?: number;
  structure?: number;
  life?: number; // walkers, butterflies, koi (bit flags)
  mode?: "stage" | "tunnel";
  cover?: number;
  coverFont?: number;
  coverArt?: string;
  coverColor?: string;
  shape: number;
  /** c = colour, g = gradient, t:<id> texture, p:<id> pattern, s:<id> scene, img = own picture */
  bg: string;
  bgA: string;
  bgB: string;
  bgImg?: string;
  /** Paper colour of the frames, cover and gussets. */
  paper: string;
  window: number;
  title: string;
  inside: string;
  ink: string;
  table: number;
  weather: number;
  speed: number;
  items: Layer[];
};

export const shapes = [
  { name: "Portrait 5×7", ratio: 5 / 7 },
  { name: "Landscape", ratio: 3 / 2 },
  { name: "Square", ratio: 1 },
];
export const frames = [
  "Plain",
  "Polaroid",
  "Taped",
  "Locket",
  "Film strip",
  "Stamp",
  "Pavilion",
];
export const fonts = [
  { name: "Storybook", css: "'Fraunces', Georgia, serif" },
  { name: "Handwritten", css: "'Caveat', cursive" },
  { name: "Elegant", css: "'Cormorant Garamond', Georgia, serif" },
  { name: "Simple", css: "'DM Sans', sans-serif" },
];
export const depths = ["Back wall", "Middle", "Front", "Pop-out"];
export const tables = [
  ["Walnut", "url(/desk.jpg)"],
  ["Linen", "#e9dfcc"],
  ["Pine", "radial-gradient(#4f7a68,#1f3b33)"],
  ["Cranberry", "radial-gradient(#b8505a,#5a1820)"],
  ["Midnight", "radial-gradient(#344978,#060e26)"],
];
export const weathers = ["Still", "Snow", "Fireflies", "Confetti", "Hearts"];

export const layer = (
  kind: Kind,
  src: string,
  x = 50,
  y = 55,
  size = 22,
  more: Partial<Layer> = {},
): Layer => ({ kind, src, x, y, size, angle: 0, depth: 2, ...more });
const text = (
  words: string,
  x: number,
  y: number,
  size: number,
  more: Partial<Layer> = {},
) => layer("text", words, x, y, size, { depth: 3, font: 0, ...more });

const base = {
  v: 2 as const,
  bgA: "#f6eedf",
  bgB: "#9e2a35",
  paper: "#9e2a35",
  window: 1,
  ink: "#2b211b",
  table: 0,
  weather: 1,
  speed: 1,
};
// New links use immutable card snapshots in stamps-v1.json.
const editions: [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
][] = [
  [
    "Midnight manor",
    "Christmas",
    "Castle",
    "Fir",
    "Deer",
    "#16463f",
    "#193753",
    "Once upon a winter",
    "May your windows glow and your table always have room for one more.",
    "A snowy adventure awaits.",
  ],
  [
    "Home for the holidays",
    "Christmas",
    "Dollhouse",
    "Fir",
    "Gift",
    "#882d38",
    "#354352",
    "Home for Christmas",
    "Here’s to the familiar sound of everyone arriving at once.",
    "Save me the last cookie.",
  ],
  [
    "Candlelight club",
    "Birthday",
    "Cake",
    "Balloons",
    "Parcel",
    "#962f50",
    "#fadcc5",
    "Make a wish",
    "Another year of you! I hope this one is full of tiny surprises and very large slices of cake.",
    "The first slice is yours.",
  ],
  [
    "A garden party",
    "Birthday",
    "Garden",
    "Balloons",
    "Cake",
    "#206658",
    "#ffebc6",
    "Your birthday picnic",
    "Meet me where the flowers grow. I’ll bring the cake, you bring a wish.",
    "Picnic for two?",
  ],
  [
    "Sealed with a kiss",
    "Love",
    "Valentine",
    "Roses",
    "Star",
    "#932345",
    "#f7deda",
    "A letter for you",
    "My favourite part of the day is the moment I get to tell you about it.",
    "You crossed my mind again.",
  ],
  [
    "Our secret garden",
    "Love",
    "Garden",
    "Roses",
    "Valentine",
    "#634255",
    "#f6e3d5",
    "Meet me in bloom",
    "If our memories were a garden, I’d spend every afternoon there.",
    "Same time next spring?",
  ],

  [
    "Birthday in a box",
    "Birthday",
    "Cake",
    "",
    "",
    "#225554",
    "#e1f1e9",
    "A little surprise",
    "You make every ordinary day worth celebrating.",
    "Make a wish!",
  ],
  [
    "Rainbow slice",
    "Birthday",
    "Cake",
    "",
    "",
    "#663654",
    "#fff2cc",
    "One sweet year",
    "Here’s to another year in full colour.",
    "I saved you the biggest slice.",
  ],
  [
    "Peach patisserie",
    "Birthday",
    "Cake",
    "",
    "",
    "#a54528",
    "#ffdfbd",
    "Golden hour",
    "May the little joys stack up all year.",
    "One wish for every candle.",
  ],
  [
    "Ribbon & roses",
    "Love",
    "Roses",
    "",
    "",
    "#942946",
    "#ffd9e6",
    "For my favourite",
    "I’d pick you in every garden.",
    "A rose for every time you made me smile.",
  ],
];
export const templates = editions.map(
  (
    [name, occasion, hero, left, right, paper, bgA, title, inside, secret],
    i,
  ) => {
    const winter = i < 2;
    const card: Card = {
      ...base,
      shape: 2,
      mode: "stage",
      structure: i,
      trim: winter ? 1 : occasion === "Birthday" ? 2 : 3,
      cover: winter ? 1 : occasion === "Birthday" ? 2 : 3,
      bg: winter ? "p:stars" : i === 4 ? "p:hearts" : "g",
      bgA,
      bgB: winter ? "#526588" : "#fff9ee",
      coverArt: "px:" + hero,
      ink: winter ? "#ffe3a0" : paper,
      paper,
      weather: winter ? 1 : occasion === "Birthday" ? 3 : 4,
      window: 0,
      table: winter ? 0 : 1,
      title,
      inside: "Dear you,\n\n" + inside + "\n\nWith love,\n",
      items: [
        layer(
          "gift",
          winter ? "berry" : occasion === "Birthday" ? "dots" : "stripe",
          25,
          80,
          17,
          { secret, depth: 3 },
        ),
      ],
    };
    return { name, occasion, card };
  },
);

export const sample = templates[0].card;

/* ───────── Backdrop CSS ───────── */
export function backdrop(
  card: Pick<Card, "bg" | "bgA" | "bgB" | "bgImg">,
): React.CSSProperties {
  const [kind, id] = card.bg.split(":");
  if (kind === "g")
    return {
      backgroundImage: `linear-gradient(165deg,${card.bgA},${card.bgB}),${grain}`,
      backgroundBlendMode: "multiply",
    };
  if (kind === "t") {
    const t = textures.find((t) => t.id === id) ?? textures[0];
    return { backgroundColor: card.bgA, backgroundImage: t.image };
  }
  if (kind === "p") {
    const p = patterns.find((p) => p.id === id) ?? patterns[0];
    const [image, size] = p.css(card.bgA, card.bgB);
    return {
      backgroundColor: card.bgA,
      backgroundImage: image,
      backgroundSize: size,
    };
  }
  if (kind === "s")
    return {
      backgroundImage: (scenes.find((s) => s.id === id) ?? scenes[0]).css,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  if (kind === "img" && card.bgImg)
    return {
      backgroundImage: `url(${card.bgImg})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  return { backgroundColor: card.bgA, backgroundImage: grain };
}

/* ───────── Sharing ───────── */
/** Photos stay on this device: links leave them out. */
export function shareable(card: Card): Card {
  return {
    ...card,
    bg: card.bg === "img" ? "t:cardstock" : card.bg,
    bgImg: undefined,
    items: card.items.filter(
      (i) => i.kind !== "photo" && !i.src.startsWith("data:"),
    ),
  };
}
export const hasLocalImages = (card: Card) =>
  (card.bg === "img" && !!card.bgImg) ||
  card.items.some((i) => i.kind === "photo" || i.src.startsWith("data:"));
// A stamp stores changed fields plus references to unchanged template pieces.
const keys = [
  "shape",
  "bg",
  "bgA",
  "bgB",
  "paper",
  "window",
  "title",
  "inside",
  "ink",
  "table",
  "weather",
  "speed",
  "mode",
  "cover",
  "coverFont",
  "coverArt",
  "coverColor",
  "trim",
  "structure",
  "life",
  "bgImg",
] as const;
function stamp(c: Card, base: Card, id: number) {
  const patch = Object.fromEntries(
    keys.flatMap((k, n) => (c[k] === base[k] ? [] : [[n, c[k] ?? null]])),
  );
  const originals = base.items.map((it) => JSON.stringify(it));
  const delta = c.items.map((it) => {
    const n = originals.indexOf(JSON.stringify(it));
    return n < 0 ? it : n;
  });
  const same =
    delta.length === originals.length && delta.every((v, n) => v === n);
  const body =
    Object.keys(patch).length || !same
      ? LZ.compressToEncodedURIComponent(
          JSON.stringify(same ? [patch] : [patch, delta]),
        )
      : "";
  return id.toString(36) + (body ? "." + body : "");
}
export function link(card: Card) {
  return encode(shareable(card));
}
function encode(c: Card) {
  const options = stampBases.map((base, i) => stamp(c, base as Card, i));
  return (
    location.origin +
    "/#s=" +
    options.reduce((a, b) => (a.length <= b.length ? a : b))
  );
}

const prefix = "data:image/webp;base64,";
// Keep binary thumbnails outside the compressed text. Reuse repeated images.
function images(card: Card, convert: (url: string) => string) {
  if (card.bg === "img" && card.bgImg) card.bgImg = convert(card.bgImg);
  else delete card.bgImg;
  for (const it of card.items)
    if (it.kind === "photo") {
      it.src = convert(it.src);
      if (it.frame === 4 && it.more) it.more = it.more.map(convert);
      else delete it.more;
    }
}
export async function pictureLink(original: Card) {
  const card = structuredClone(original),
    files: string[] = [];
  images(card, (url) => {
    if (!files.includes(url)) files.push(url);
    return String(files.indexOf(url));
  });
  if (!files.length) return link(original);
  const base = encode(card);
  const budget = Math.floor((15500 - base.length) / files.length) - 1;
  const parts = [];
  for (const src of files) {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    let data = "";
    for (const size of [600, 440, 320, 250, 190, 140, 100, 72, 52]) {
      const scale = Math.min(1, size / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas
        .getContext("2d")!
        .drawImage(img, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/webp", size > 200 ? 0.76 : 0.58);
      if (url.startsWith(prefix) && url.length - prefix.length <= budget) {
        data = url.slice(prefix.length);
        break;
      }
    }
    if (!data) throw Error("Too many images");
    parts.push(
      data.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, ""),
    );
  }
  return [base, ...parts].join("~");
}
function unpack(raw: string) {
  const [code, ...parts] = raw.split("~");
  const card = decode(code);
  if (parts.length)
    images(card, (url) => {
      const data = parts[Number(url)];
      if (!data || !/^[a-zA-Z0-9_-]+$/.test(data))
        throw Error("Invalid picture");
      return (
        prefix +
        data.replaceAll("-", "+").replaceAll("_", "/") +
        "=".repeat((4 - (data.length % 4)) % 4)
      );
    });
  return card;
}
const picture = (src: unknown) =>
  typeof src === "string" &&
  src.startsWith(prefix) &&
  src.length <= 16000 &&
  /^[a-zA-Z0-9+/]+=*$/.test(src.slice(prefix.length));
function decode(raw: string) {
  const [id, data] = raw.split(".");
  if (!/^[a-z0-9]+$/.test(id) || !stampBases[parseInt(id, 36)])
    throw Error("Invalid template");
  const card = structuredClone(stampBases[parseInt(id, 36)] as Card);
  if (!data) return card;
  const [patch, items] = JSON.parse(LZ.decompressFromEncodedURIComponent(data));
  keys.forEach((k, i) => {
    if (Object.hasOwn(patch, i)) {
      if (patch[i] === null) delete card[k];
      else Object.assign(card, { [k]: patch[i] });
    }
  });
  if (items)
    card.items = items.map((it: number | Layer) =>
      typeof it === "number" ? card.items[it] : it,
    );
  return card;
}

const hex = (s: unknown) => typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s);
const str = (s: unknown, max: number) =>
  typeof s === "string" && s.length <= max;
const bgOk = (bg: string) => {
  const [kind, id] = bg.split(":");
  return (
    kind === "c" ||
    kind === "g" ||
    (kind === "t" && textures.some((t) => t.id === id)) ||
    (kind === "p" && patterns.some((p) => p.id === id)) ||
    (kind === "s" && scenes.some((s) => s.id === id))
  );
};
function valid(c: Card) {
  return (
    c.v === 2 &&
    (c.life === undefined ||
      (Number.isInteger(c.life) && c.life >= 0 && c.life <= 7)) &&
    (c.structure === undefined ||
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].includes(c.structure)) &&
    [undefined, 0, 1, 2, 3].includes(c.trim) &&
    [undefined, "stage", "tunnel"].includes(c.mode) &&
    (c.cover === undefined || [0, 1, 2, 3, 4].includes(c.cover)) &&
    (c.coverArt === undefined || isSticker(c.coverArt)) &&
    (c.coverColor === undefined || hex(c.coverColor)) &&
    fonts[c.coverFont ?? 0] &&
    shapes[c.shape] &&
    typeof c.bg === "string" &&
    (bgOk(c.bg) || (c.bg === "img" && picture(c.bgImg))) &&
    [c.bgA, c.bgB, c.paper, c.ink].every(hex) &&
    windowShapes[c.window] &&
    str(c.title, 40) &&
    str(c.inside, 600) &&
    tables[c.table] &&
    weathers[c.weather] &&
    [0.65, 1, 1.5].includes(c.speed) &&
    Array.isArray(c.items) &&
    c.items.length <= 40 &&
    c.items.every(
      (i) =>
        [i.x, i.y, i.size, i.angle, i.depth].every(Number.isFinite) &&
        i.size <= 80 &&
        i.depth >= 0 &&
        i.depth <= 3 &&
        (i.tint === undefined || i.tint === "" || hex(i.tint)) &&
        ((i.kind === "photo" &&
          picture(i.src) &&
          [0, 1, 2, 3, 4, 5, 6].includes(i.frame ?? 0) &&
          str(i.caption ?? "", 100) &&
          (!i.more ||
            (Array.isArray(i.more) &&
              i.more.length <= 2 &&
              i.more.every(picture)))) ||
          (i.kind === "sticker" && isSticker(i.src)) ||
          (i.kind === "gift" &&
            wraps.some((w) => w.id === i.src) &&
            str(i.secret ?? "", 200)) ||
          (i.kind === "text" &&
            str(i.src, i.frame === 1 ? 200 : 80) &&
            fonts[i.font ?? 0])),
    )
  );
}
/** Upgrades links made before tunnel books. */
function upgrade(old: {
  background: number;
  shape: number;
  note: string;
  from: string;
  title?: string;
  weather?: number;
  speed?: number;
  table?: number;
  items: {
    src: string;
    x: number;
    y: number;
    size: number;
    angle: number;
    secret?: string;
  }[];
}): Card {
  const items: Layer[] = old.items.map((i, n) =>
    i.secret
      ? layer("gift", "berry", i.x, i.y, Math.min(i.size, 18), {
          secret: i.secret,
          depth: 1,
        })
      : layer("sticker", "px:" + i.src, i.x, i.y, i.size, {
          angle: i.angle,
          depth: Math.min(3, n % 3),
        }),
  );
  if (old.note) items.push(text(old.note, 50, 20, 7));
  return {
    ...base,
    shape: 1,
    bg:
      ["s:village", "s:pines", "p:plaid", "s:sunset", "s:theatre"][
        old.background
      ] ?? "s:theatre",
    window: 2,
    title: old.title ?? "A Christmas wish",
    inside: "\n" + (old.from || ""),
    paper: "#7d1d2c",
    ink: "#fbf1dc",
    weather: Math.min(old.weather ?? 1, 2),
    speed: old.speed ?? 1,
    table: 0,
    items,
  };
}
export function readCard() {
  return readLink(location.origin + "/" + location.hash);
}
export function readLink(url: string): Card | false | null {
  const hash = new URL(url).hash;
  const compact = hash.startsWith("#s=");
  if (!compact && !hash.startsWith("#open=")) return null;
  try {
    if (hash.length > 16000) return false;
    let c = compact
      ? unpack(hash.slice(3))
      : JSON.parse(LZ.decompressFromEncodedURIComponent(hash.slice(6)));
    if (c.v !== 2) c = upgrade(c);
    return valid(c) ? c : false;
  } catch {
    return false;
  }
}

/** Reads a picture from the gallery or files, shrunk to stay light. */
export async function photo(file: File, max = 900) {
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.82);
}

export const hasWater = (id: number) => [0, 3, 5].includes(id);
export const residents = (card: Card) =>
  card.life ?? (hasWater(card.structure ?? 0) ? 7 : 3);
