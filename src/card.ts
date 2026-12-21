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
  { name: "Postcard", ratio: 3 / 2 },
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
export const blank = (shape = 0): Card => ({
  ...base,
  shape,
  bg: "t:cardstock",
  window: 0,
  title: "For you",
  inside: "Dear friend,\n\n\n\nWith love,",
  weather: 0,
  items: [],
});

export const templates: { name: string; occasion: string; card: Card }[] = [
  {
    name: "Merry & minimal",
    occasion: "Christmas",
    card: {
      ...base,
      shape: 0,
      bg: "c",
      bgA: "#f3e3dc",
      window: 4,
      paper: "#fbf6f1",
      ink: "#7d1d2c",
      weather: 1,
      table: 1,
      title: "merry & bright",
      inside:
        "Hi love,\n\nWishing you slow mornings, warm lights and a December that feels like a deep breath.\n\nxx",
      items: [
        layer("sticker", "dd:sparkles", 26, 30, 12, {
          depth: 0,
          tint: "#c9a24a",
        }),
        layer("sticker", "wc:christmas-tree", 50, 58, 34, { depth: 1 }),
        layer("gift", "stripe", 70, 76, 12, {
          depth: 1,
          secret: "Brunch on me, first weekend of January.",
        }),
        layer("sticker", "dd:star", 76, 24, 9, {
          depth: 2,
          tint: "#c9a24a",
          angle: 12,
        }),
        text("merry\n& bright", 50, 15, 9, { font: 2, depth: 3 }),
        layer("text", "you make the whole season softer ✶", 26, 84, 3.2, {
          depth: 3,
          font: 1,
          frame: 1,
          angle: -4,
        }),
      ],
    },
  },
  {
    name: "Golden hour",
    occasion: "New Year",
    card: {
      ...base,
      shape: 1,
      bg: "g",
      bgA: "#ffb38a",
      bgB: "#3b2a6b",
      window: 0,
      paper: "#fffaf5",
      ink: "#fffaf5",
      weather: 3,
      table: 4,
      title: "new chapter",
      inside:
        "To you,\n\nHere's to softer days, louder laughs and every little win in between. Can't wait to see what you do this year.\n\nCheers,",
      items: [
        layer("sticker", "dd:fireworks", 18, 26, 18, { depth: 0 }),
        layer("sticker", "dd:fireworks", 84, 20, 13, { depth: 0, angle: 20 }),
        layer("sticker", "dd:clinking-glasses", 78, 66, 20, {
          depth: 2,
          angle: 8,
        }),
        layer("gift", "stripe", 22, 72, 11, {
          depth: 1,
          secret: "First adventure of the year: you pick, I drive.",
        }),
        text("NEW YEAR\nNEW CHAPTER", 48, 42, 7.5, { font: 3, depth: 3 }),
        text("2027", 48, 68, 5, { font: 2, depth: 3 }),
      ],
    },
  },
  {
    name: "It's your day",
    occasion: "Birthday",
    card: {
      ...base,
      shape: 2,
      bg: "g",
      bgA: "#ffd6a5",
      bgB: "#ff8fab",
      window: 0,
      paper: "#fffaf5",
      ink: "#2b211b",
      weather: 3,
      table: 1,
      title: "it's your day",
      inside:
        "Happy birthday!\n\nAnother year of you being the best part of everyone's group chat. Have the sweetest day.\n\nLove,",
      items: [
        layer("sticker", "dd:balloon", 20, 26, 18, { depth: 0, angle: -8 }),
        layer("sticker", "dd:balloon", 82, 22, 14, {
          depth: 0,
          angle: 10,
          tint: "#7fa38f",
        }),
        layer("sticker", "wc:birthday-cake", 50, 66, 32, { depth: 1 }),
        layer("sticker", "dd:party-popper", 80, 72, 16, {
          depth: 2,
          angle: -12,
        }),
        layer("gift", "dots", 22, 76, 12, {
          depth: 2,
          secret: "Concert tickets. Clear your Saturday!",
        }),
        text("it's your\nday", 50, 30, 9.5, { font: 0, depth: 3 }),
      ],
    },
  },
  {
    name: "Soft love note",
    occasion: "Love",
    card: {
      ...base,
      shape: 0,
      bg: "c",
      bgA: "#e8c7c8",
      window: 0,
      paper: "#fffaf5",
      ink: "#7d1d2c",
      weather: 4,
      table: 1,
      title: "for my person",
      inside:
        "My person,\n\nThank you for the coffee runs, the playlists and every ordinary day that feels special with you.\n\nAlways,",
      items: [
        layer("sticker", "sb:tape-stripes", 50, 7, 36, {
          depth: 3,
          angle: -2,
          tint: "#c4453c",
        }),
        layer("sticker", "dd:love-letter", 70, 64, 26, { depth: 1, angle: 8 }),
        layer("sticker", "wc:rose", 24, 70, 20, { depth: 2, angle: -10 }),
        layer("gift", "berry", 50, 82, 11, {
          depth: 1,
          secret: "Dinner at our spot. Friday. Wear the nice shoes.",
        }),
        text("for my\nperson", 50, 26, 10, { font: 2, depth: 3 }),
        layer("text", "p.s. there's something hidden in here…", 32, 48, 3.2, {
          depth: 2,
          font: 1,
          frame: 1,
          angle: -5,
        }),
      ],
    },
  },
  {
    name: "Sage thank you",
    occasion: "Thank you",
    card: {
      ...base,
      shape: 1,
      bg: "c",
      bgA: "#b9c4ad",
      window: 0,
      paper: "#f6eedf",
      ink: "#24362e",
      weather: 0,
      table: 1,
      title: "thank you",
      inside:
        "Thank you,\n\nfor showing up, for the little things and the big ones. It meant more than you know.\n\nWith gratitude,",
      items: [
        layer("sticker", "wc:bouquet", 24, 56, 34, { depth: 1, angle: -6 }),
        layer("sticker", "sb:stamp-heart", 84, 22, 14, { depth: 2, angle: 8 }),
        text("thank you", 62, 40, 10, { font: 2, depth: 3 }),
        layer(
          "text",
          "you made the hard weeks easier. coffee's on me ☕",
          64,
          70,
          3.2,
          {
            depth: 2,
            font: 1,
            frame: 1,
            angle: 3,
          },
        ),
      ],
    },
  },
  {
    name: "Christmas theatre",
    occasion: "Christmas",
    card: {
      ...base,
      shape: 1,
      bg: "s:theatre",
      window: 2,
      paper: "#7d1d2c",
      ink: "#fbf1dc",
      title: "A Christmas wish",
      inside:
        "Dear Sam,\n\nI hope this little theatre brings a bit of snow and sparkle to your evening. Look closely, I hid something for you.\n\nWith love,\nAlex",
      items: [
        layer("sticker", "px:Moon", 52, 30, 14, { depth: 0 }),
        layer("sticker", "px:Fir", 28, 62, 40, { depth: 1 }),
        layer("gift", "berry", 47, 76, 12, {
          depth: 1,
          secret: "My favourite gift is time with you.",
        }),
        layer("sticker", "px:Snowman", 72, 66, 32, { depth: 2 }),
        text("Merry Christmas!", 50, 16, 7, { font: 0, depth: 3 }),
      ],
    },
  },
  {
    name: "Cocoa by the fire",
    occasion: "Christmas",
    card: {
      ...base,
      shape: 0,
      bg: "p:plaid",
      bgA: "#9e2a35",
      bgB: "#2f5d50",
      window: 2,
      paper: "#f6eedf",
      ink: "#fbf1dc",
      title: "Warm wishes",
      inside:
        "Hi you,\n\nPour a mug, put your feet up and have the coziest Christmas.\n\nLove,\n",
      items: [
        layer("sticker", "wc:candle", 22, 62, 16, { depth: 1 }),
        layer("sticker", "wc:scarf", 76, 46, 18, { depth: 1, angle: 10 }),
        layer("gift", "kraft", 72, 72, 18, {
          depth: 1,
          secret: "Cocoa date when you're back? My treat.",
        }),
        layer("sticker", "wc:hot-beverage", 46, 74, 34, { depth: 2 }),
        layer("sticker", "wc:cookie", 74, 82, 16, { depth: 3, angle: 12 }),
        layer("sticker", "sb:tape-stripes", 50, 8, 40, {
          depth: 3,
          angle: -3,
          tint: "#2f5d50",
        }),
        text("Warm wishes", 50, 24, 9, { font: 1, depth: 3 }),
      ],
    },
  },
  {
    name: "Snowy pines",
    occasion: "Christmas",
    card: {
      ...base,
      shape: 1,
      bg: "s:pines",
      window: 4,
      paper: "#f6eedf",
      ink: "#2b211b",
      title: "Let it snow",
      inside:
        "Dear you,\n\nWishing you quiet snowy walks and a very merry season.\n\nWarmly,\n",
      items: [
        layer("sticker", "wc:evergreen-tree", 16, 62, 16, { depth: 1 }),
        layer("sticker", "wc:evergreen-tree", 84, 60, 18, { depth: 1 }),
        layer("gift", "plaid", 80, 74, 9, {
          depth: 1,
          secret: "You found the hidden one! Happy holidays.",
        }),
        layer("sticker", "wc:deer", 36, 70, 22, { depth: 2 }),
        layer("sticker", "wc:fox", 66, 78, 15, { depth: 3 }),
        layer("sticker", "dd:snowflake", 20, 26, 8, { depth: 3 }),
        layer("sticker", "dd:snowflake", 82, 20, 6, { depth: 3, angle: 20 }),
        text("Let it snow", 50, 20, 7, { font: 1, depth: 3 }),
      ],
    },
  },
  {
    name: "Midnight toast",
    occasion: "New Year",
    card: {
      ...base,
      shape: 2,
      bg: "s:city",
      window: 3,
      paper: "#2b2d4a",
      ink: "#f6d27a",
      weather: 3,
      title: "Hello 2027",
      inside:
        "Happy New Year!\n\nHere's to more laughs, more adventures and more of us.\n\nCheers,\n",
      items: [
        layer("sticker", "dd:fireworks", 26, 26, 24, { depth: 0 }),
        layer("sticker", "dd:sparkles", 76, 22, 14, { depth: 1 }),
        layer("gift", "dots", 26, 72, 12, {
          depth: 1,
          secret: "Resolution: more weekends together.",
        }),
        layer("sticker", "dd:bottle-with-popping-cork", 72, 68, 24, {
          depth: 2,
          angle: 14,
        }),
        layer("sticker", "dd:clinking-glasses", 44, 72, 26, { depth: 3 }),
        text("Happy New Year", 50, 46, 9, { font: 0, depth: 3 }),
      ],
    },
  },
  {
    name: "Confetti cake",
    occasion: "Birthday",
    card: {
      ...base,
      shape: 0,
      bg: "p:dots",
      bgA: "#f6eedf",
      bgB: "#e8a2a0",
      window: 2,
      paper: "#f2c48d",
      ink: "#9e2a35",
      weather: 3,
      title: "Happy birthday",
      inside:
        "Happy birthday!\n\nMake a wish, then make another one.\n\nLove,\n",
      items: [
        layer("sticker", "wc:balloon", 22, 26, 20, { depth: 1, angle: -10 }),
        layer("sticker", "wc:balloon", 80, 24, 18, {
          depth: 1,
          angle: 8,
          tint: "#3d5a80",
        }),
        layer("gift", "stripe", 76, 70, 16, {
          depth: 2,
          secret: "Your real present is hiding in the hallway.",
        }),
        layer("sticker", "wc:birthday-cake", 44, 72, 38, { depth: 2 }),
        layer("sticker", "dd:party-popper", 18, 80, 18, { depth: 3 }),
        text("Happy Birthday!", 50, 44, 9, { font: 1, depth: 3 }),
      ],
    },
  },
  {
    name: "You & me",
    occasion: "Love",
    card: {
      ...base,
      shape: 2,
      bg: "p:gingham",
      bgA: "#f6eedf",
      bgB: "#e8a2a0",
      window: 4,
      paper: "#c4453c",
      ink: "#9e2a35",
      weather: 4,
      title: "For my favourite",
      inside:
        "My love,\n\nEvery day with you is my favourite day.\n\nAlways,\n",
      items: [
        layer("sticker", "wc:rose", 24, 62, 22, { depth: 1, angle: -12 }),
        layer("sticker", "sb:stamp-heart", 78, 30, 16, { depth: 1, angle: 8 }),
        layer("gift", "berry", 70, 74, 14, {
          depth: 2,
          secret: "Dinner on Friday. You pick the place.",
        }),
        layer("sticker", "wc:red-heart", 46, 60, 26, { depth: 2 }),
        layer("sticker", "dd:love-letter", 30, 28, 16, { depth: 3, angle: -8 }),
        text("You & me", 50, 84, 9, { font: 1, depth: 3 }),
      ],
    },
  },
  {
    name: "Thank you bouquet",
    occasion: "Thank you",
    card: {
      ...base,
      shape: 0,
      bg: "t:watercolour",
      window: 1,
      paper: "#7fa38f",
      ink: "#2f5d50",
      weather: 0,
      title: "Thank you",
      inside:
        "Dear friend,\n\nThank you, truly. You made such a difference.\n\nGratefully,\n",
      items: [
        layer("sticker", "sb:fern", 26, 58, 26, { depth: 1, angle: -18 }),
        layer("sticker", "sb:postmark", 72, 20, 28, { depth: 1, angle: 10 }),
        layer("gift", "kraft", 74, 76, 14, {
          depth: 1,
          secret: "Coffee is on me next time.",
        }),
        layer("sticker", "wc:bouquet", 52, 62, 36, { depth: 2 }),
        layer("sticker", "sb:tag", 30, 84, 26, { depth: 3, angle: -6 }),
        text("Thank you", 50, 22, 10, { font: 1, depth: 3 }),
      ],
    },
  },
  { name: "Blank portrait", occasion: "Blank", card: blank(0) },
  { name: "Blank postcard", occasion: "Blank", card: blank(1) },
  { name: "Blank square", occasion: "Blank", card: blank(2) },
];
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
];
for (const t of templates) {
  if (t.occasion === "Blank") continue;
  t.card.cover =
    t.occasion === "Birthday"
      ? 2
      : t.occasion === "Love"
        ? 3
        : t.occasion === "Christmas"
          ? 1
          : 4;
  t.card.items.push(
    ...[13, 87].map((x, j) =>
      layer("sticker", "dd:sparkles", x, j ? 84 : 16, 7, {
        depth: 3,
        tint: "#cf9d43",
        angle: j ? 15 : -15,
      }),
    ),
  );
}
const additions = editions.map(
  (
    [name, occasion, hero, left, right, paper, bgA, title, inside, secret],
    i,
  ) => {
    const winter = i < 2;
    const card: Card = {
      ...base,
      shape: 2,
      mode: "stage",
      trim: winter ? 1 : i < 4 ? 2 : 3,
      cover: winter ? 1 : i < 4 ? 2 : 3,
      bg: winter ? "p:stars" : i === 4 ? "p:hearts" : "g",
      bgA,
      bgB: winter ? "#526588" : "#fff9ee",
      coverArt: "px:" + hero,
      ink: winter ? "#ffe3a0" : paper,
      paper,
      weather: winter ? 1 : i < 4 ? 3 : 4,
      window: 0,
      table: winter ? 0 : 1,
      title,
      inside: "Dear you,\n\n" + inside + "\n\nWith love,\n",
      items: [
        layer("sticker", "px:" + hero, 51, 49, 57, { depth: 1 }),
        layer("sticker", "px:" + left, 20, 55, 35, { depth: 2, angle: -6 }),
        layer("sticker", "px:" + right, 78, 66, 29, { depth: 2, angle: 5 }),
        layer("sticker", "px:Star", 14, 25, 9, { depth: 0 }),
        layer("sticker", "px:Star", 83, 29, 7, { depth: 0 }),
        layer(
          "gift",
          winter ? "berry" : i < 4 ? "dots" : "stripe",
          44,
          82,
          17,
          { secret, depth: 3 },
        ),
        text(title, 50, 9, 5.7, { font: 2, depth: 0 }),
      ],
    };
    return { name, occasion, card };
  },
);
templates.unshift(...additions);

export const sample = templates.find(
  (t) => t.name === "Christmas theatre",
)!.card;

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
  card.bg === "img" ||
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
  const c = shareable(card);
  const options = stampBases.map((base, i) => stamp(c, base as Card, i));
  return (
    location.origin +
    "/#s=" +
    options.reduce((a, b) => (a.length <= b.length ? a : b))
  );
}
function unpack(raw: string) {
  const [id, data] = raw.split(".");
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
    [undefined, 0, 1, 2, 3].includes(c.trim) &&
    [undefined, "stage", "tunnel"].includes(c.mode) &&
    (c.cover === undefined || [0, 1, 2, 3, 4].includes(c.cover)) &&
    (c.coverArt === undefined || isSticker(c.coverArt)) &&
    (c.coverColor === undefined || hex(c.coverColor)) &&
    fonts[c.coverFont ?? 0] &&
    shapes[c.shape] &&
    typeof c.bg === "string" &&
    bgOk(c.bg) &&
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
        ((i.kind === "sticker" && isSticker(i.src)) ||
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
export function readCard(): Card | false | null {
  const compact = location.hash.startsWith("#s=");
  if (!compact && !location.hash.startsWith("#open=")) return null;
  try {
    if (location.hash.length > 16000) return false;
    let c = compact
      ? unpack(location.hash.slice(3))
      : JSON.parse(
          LZ.decompressFromEncodedURIComponent(location.hash.slice(6)),
        );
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
