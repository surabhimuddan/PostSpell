// All PostSpell artwork is drawn here as SVG so it can be recoloured and kept tiny in links.
import { paint, silhouette, ink } from "./art.generated";

const svg = (viewBox: string, body: string, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${extra}>${body}</svg>`;
export const uri = (s: string) =>
  "data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27");
const hash = (s: string) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/* ───────── Palette ───────── */
export const cozy = [
  "#9e2a35", // cranberry
  "#c4453c", // holly berry
  "#e8a2a0", // blush
  "#f2c48d", // honey
  "#c49a6c", // kraft
  "#7a5638", // cocoa
  "#2f5d50", // forest
  "#7fa38f", // sage
  "#3d5a80", // denim
  "#a8c3d6", // frost
  "#f6eedf", // cream
  "#2b211b", // ink
];
const washes = [
  "#f2b8a2",
  "#f6d27a",
  "#a9cfb8",
  "#c9b6e4",
  "#a8c8e8",
  "#f4c3c3",
];

/* ───────── Watercolour stickers ───────── */
function watercolour(body: string, seed: number, tint?: string) {
  const tinted = tint
    ? `<feFlood flood-color="${tint}" result="t"/><feBlend in="t" in2="d0" mode="color" result="t2"/><feComposite in="t2" in2="d0" operator="in" result="d"/>`
    : `<feOffset in="d0" result="d"/>`;
  return svg(
    "-2 -2 36 36",
    `<defs><filter id="w" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="${seed}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="d0"/>${tinted}
<feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="3" seed="${seed + 5}" result="g"/>
<feColorMatrix in="g" type="saturate" values="0" result="gg"/>
<feComponentTransfer in="gg" result="gm"><feFuncR type="linear" slope="0.42" intercept="0.68"/><feFuncG type="linear" slope="0.42" intercept="0.68"/><feFuncB type="linear" slope="0.42" intercept="0.68"/></feComponentTransfer>
<feBlend in="d" in2="gm" mode="multiply" result="m"/>
<feComposite in="m" in2="d" operator="in" result="mm"/>
<feMorphology in="d" operator="erode" radius="0.45" result="er"/>
<feComposite in="d" in2="er" operator="out" result="edge"/>
<feColorMatrix in="edge" type="matrix" values="0.6 0 0 0 0 0 0.6 0 0 0 0 0 0.6 0 0 0 0 0 0.7 0" result="ed"/>
<feComponentTransfer in="mm" result="soft"><feFuncA type="linear" slope="0.92"/></feComponentTransfer>
<feMerge><feMergeNode in="soft"/><feMergeNode in="ed"/></feMerge></filter></defs><g filter="url(#w)">${body}</g>`,
  );
}

/* ───────── Doodle stickers: wobbly ink, offset colour wash, die-cut edge ───────── */
function doodle(name: string, tint?: string) {
  const wash = washes[hash(name) % washes.length];
  const pen = tint || ["#2b211b", "#9e2a35", "#2f5d50"][hash(name) % 3];
  return svg(
    "-3 -3 38 38",
    `<defs>
<filter id="c" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.7" result="m"/><feFlood flood-color="#fffaf0"/><feComposite in2="m" operator="in"/></filter>
<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceAlpha" in2="n" scale="2.2" result="d"/><feFlood flood-color="${wash}"/><feComposite in2="d" operator="in"/></filter>
<filter id="l" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.25" numOctaves="1" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0.7"/></filter></defs>
<g filter="url(#c)" color="#000">${ink[name]}${silhouette[name]}</g>
<g filter="url(#s)" transform="translate(1.2 1)">${silhouette[name]}</g><g filter="url(#l)" color="${pen}">${ink[name]}</g>`,
  );
}

/* ───────── Scrapbook pieces ───────── */
const paperGrain = `<filter id="p"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope="0.3" intercept="0.78"/><feFuncG type="linear" slope="0.3" intercept="0.78"/><feFuncB type="linear" slope="0.3" intercept="0.78"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="multiply" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in"/></filter>`;
const jagged = (w: number, h: number) => {
  let left = "",
    right = "";
  for (let y = 0; y <= h; y += 4) {
    left = `L${y % 8 ? 3 : 0} ${y} ` + left;
    right += `L${w - (y % 8 ? 3 : 0)} ${y} `;
  }
  return `M0 0 ${right}${left}Z`;
};
function tape(pattern: string, t: string) {
  const id = "tp" + pattern;
  const fills: Record<string, string> = {
    stripes: `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${t}"/><rect width="4" height="10" fill="#fff" opacity=".45"/></pattern>`,
    dots: `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${t}"/><circle cx="5" cy="5" r="2" fill="#fff" opacity=".7"/></pattern>`,
    plaid: `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${t}"/><rect width="16" height="5" fill="#fff" opacity=".3"/><rect width="5" height="16" fill="#fff" opacity=".3"/><rect y="11" width="16" height="1" fill="#000" opacity=".2"/><rect x="11" width="1" height="16" fill="#000" opacity=".2"/></pattern>`,
  };
  return svg(
    "0 0 120 32",
    `<defs>${fills[pattern]}${paperGrain}</defs><path d="${jagged(120, 32)}" fill="url(#${id})" opacity=".86" filter="url(#p)"/>`,
  );
}
function perforated(w: number, h: number, r: number) {
  let d = `M0 0H${w}V${h}H0Z`;
  for (let x = r * 2; x < w; x += r * 3)
    d += `M${x - r} 0a${r} ${r} 0 0 0 ${2 * r} 0ZM${x - r} ${h}a${r} ${r} 0 0 1 ${2 * r} 0Z`;
  for (let y = r * 2; y < h; y += r * 3)
    d += `M0 ${y - r}a${r} ${r} 0 0 1 0 ${2 * r}ZM${w} ${y - r}a${r} ${r} 0 0 0 0 ${2 * r}Z`;
  return d;
}
function stamp(icon: string, t: string) {
  return svg(
    "0 0 80 96",
    `<defs>${paperGrain}</defs><path fill-rule="evenodd" d="${perforated(80, 96, 3)}" fill="#fbf5e8" filter="url(#p)"/>
<rect x="8" y="8" width="64" height="80" fill="${t}"/><rect x="11" y="11" width="58" height="74" fill="none" stroke="#fff" stroke-opacity=".6"/>
<g transform="translate(18 22) scale(1.4)">${paint[icon]}</g>
<text x="62" y="25" text-anchor="end" font-family="Georgia,serif" font-size="13" fill="#fff">25</text>
<text x="40" y="80" text-anchor="middle" font-family="Georgia,serif" font-size="7" letter-spacing="1.5" fill="#fff">POSTSPELL</text>`,
  );
}
const scrapbook: Record<string, [string, (t: string) => string]> = {
  "tape-stripes": ["#e8a2a0", (t) => tape("stripes", t)],
  "tape-dots": ["#7fa38f", (t) => tape("dots", t)],
  "tape-plaid": ["#9e2a35", (t) => tape("plaid", t)],
  "stamp-heart": ["#c4453c", (t) => stamp("red-heart", t)],
  "stamp-tree": ["#2f5d50", (t) => stamp("christmas-tree", t)],
  "stamp-moon": ["#3d5a80", (t) => stamp("crescent-moon", t)],
  ticket: [
    "#f2c48d",
    (t) =>
      svg(
        "0 0 140 64",
        `<defs>${paperGrain}</defs><path filter="url(#p)" fill="${t}" d="M0 0H140V24a8 8 0 0 0 0 16V64H0V40a8 8 0 0 0 0-16Z"/>
<path d="M104 4V60" stroke="#2b211b" stroke-opacity=".5" stroke-dasharray="3 3"/>
<text x="52" y="30" text-anchor="middle" font-family="Georgia,serif" font-size="13" letter-spacing="3" fill="#2b211b">ADMIT</text>
<text x="52" y="46" text-anchor="middle" font-family="Georgia,serif" font-size="13" letter-spacing="3" fill="#2b211b">ONE</text>
<text x="122" y="36" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#2b211b" transform="rotate(-90 122 34)">No. 25</text>`,
      ),
  ],
  tag: [
    "#c49a6c",
    (t) =>
      svg(
        "0 0 120 70",
        `<defs>${paperGrain}</defs><path d="M2 8C20 4 18 30 34 35" stroke="#7a5638" stroke-width="1.6" fill="none"/>
<path filter="url(#p)" fill="${t}" d="M30 18 46 4H116V66H46L30 52Z"/><circle cx="42" cy="35" r="5" fill="#fbf5e8"/>
<circle cx="42" cy="35" r="7.5" fill="none" stroke="#fff" stroke-opacity=".6"/>
<text x="84" y="40" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="15" fill="#2b211b">for you</text>`,
      ),
  ],
  banner: [
    "#9e2a35",
    (t) =>
      svg(
        "0 0 160 50",
        `<defs>${paperGrain}</defs><path filter="url(#p)" fill="${t}" d="M0 10H26V44H0L8 27Z"/><path filter="url(#p)" fill="${t}" d="M160 10H134V44H160L152 27Z"/>
<path d="M26 44 34 36H26ZM134 44 126 36H134Z" fill="#000" opacity=".35"/>
<rect filter="url(#p)" x="18" y="4" width="124" height="32" fill="${t}"/>
<text x="80" y="26" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="16" fill="#fbf5e8">with love</text>`,
      ),
  ],
  fern: [
    "#5e7f5a",
    (t) => {
      let leaves = "";
      for (let i = 0; i < 9; i++) {
        const y = 14 + i * 10,
          s = 1 - i * 0.07;
        leaves += `<path d="M50 ${y}c-${18 * s} -${4} -${28 * s} ${2} -${34 * s} ${10}c${12 * s} ${2} ${24 * s} 0 ${34 * s} -${8}Z"/><path d="M50 ${y + 4}c${18 * s} -4 ${28 * s} 2 ${34 * s} 10c-${12 * s} 2 -${24 * s} 0 -${34 * s} -8Z"/>`;
      }
      return svg(
        "0 0 100 120",
        `<defs>${paperGrain}</defs><g fill="${t}" filter="url(#p)" transform="rotate(-8 50 60)">${leaves}<path d="M49 6h2v112h-2z"/></g>`,
      );
    },
  ],
  postmark: [
    "#3d5a80",
    (t) => {
      let waves = "";
      for (let i = 0; i < 5; i++)
        waves += `<path d="M66 ${28 + i * 8}q8-5 16 0t16 0 16 0 16 0" fill="none"/>`;
      return svg(
        "0 0 140 80",
        `<g stroke="${t}" stroke-width="2.2" opacity=".85"><circle cx="38" cy="40" r="30" fill="none"/><circle cx="38" cy="40" r="22" fill="none"/>${waves}</g>
<g fill="${t}" opacity=".85" font-family="Georgia,serif" text-anchor="middle"><text x="38" y="37" font-size="8" letter-spacing="1">NORTH</text><text x="38" y="48" font-size="8" letter-spacing="1">POLE</text></g>`,
      );
    },
  ],
};

/* ───────── Classic paper cutouts (original PNG art) ───────── */
const classic = ["Castle","Dollhouse","Pavilion","Garden","Cake","Balloons","Parcel","Roses","Valentine","Fir", "Moon", "Gift", "Snowman", "Star", "Deer"];

export const stickerSets = [
  {
    id: "wc",
    name: "Watercolour",
    items: Object.keys(paint),
  },
  { id: "sb", name: "Scrapbook", items: Object.keys(scrapbook) },
  { id: "dd", name: "Doodles", items: Object.keys(ink) },
  { id: "px", name: "Vintage", items: classic },
];
export const isSticker = (src: string) => {
  const [set, name] = src.split(":");
  return (
    (set === "wc" && name in paint) ||
    (set === "dd" && name in ink) ||
    (set === "sb" && name in scrapbook) ||
    (set === "px" && classic.includes(name))
  );
};
export const stickerName = (src: string) =>
  (src.split(":")[1] || "sticker").replace(/-/g, " ");

const cache = new Map<string, string>();
/** Image URL for a sticker id like "wc:fox", optionally recoloured. */
export function sticker(src: string, tint = "") {
  const key = src + tint;
  if (cache.has(key)) return cache.get(key)!;
  const [set, name] = src.split(":");
  let out = "/" + name + ".png";
  if (set === "wc")
    out = uri(watercolour(paint[name], (hash(name) % 9) + 1, tint));
  if (set === "dd") out = uri(doodle(name, tint));
  if (set === "sb") out = uri(scrapbook[name][1](tint || scrapbook[name][0]));
  cache.set(key, out);
  return out;
}
/** PNG stickers are tinted with a blend overlay instead of redrawing. */
export const tintsByOverlay = (src: string) => src.startsWith("px:");

/* ───────── Presents ───────── */
export const wraps = [
  {
    id: "berry",
    name: "Cranberry",
    paper: "#9e2a35",
    ribbon: "#f2c48d",
    motif: "",
  },
  {
    id: "plaid",
    name: "Tartan",
    paper: "#2f5d50",
    ribbon: "#c4453c",
    motif: "plaid",
  },
  {
    id: "kraft",
    name: "Kraft & twine",
    paper: "#c49a6c",
    ribbon: "#f6eedf",
    motif: "twine",
  },
  {
    id: "dots",
    name: "Polka",
    paper: "#f6eedf",
    ribbon: "#2f5d50",
    motif: "dots",
  },
  {
    id: "stripe",
    name: "Candy",
    paper: "#f4c3c3",
    ribbon: "#9e2a35",
    motif: "stripe",
  },
];
function motif(kind: string, paper: string) {
  const id = "m" + kind;
  const p: Record<string, string> = {
    plaid: `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${paper}"/><rect width="14" height="4" fill="#000" opacity=".22"/><rect width="4" height="14" fill="#000" opacity=".22"/><rect y="9" width="14" height="1" fill="#fff" opacity=".35"/></pattern>`,
    dots: `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${paper}"/><circle cx="6" cy="6" r="2.2" fill="#c4453c"/></pattern>`,
    stripe: `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="12" height="12" fill="${paper}"/><rect width="5" height="12" fill="#fff" opacity=".7"/></pattern>`,
    twine: `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${paper}"/><circle cx="4" cy="6" r=".8" fill="#7a5638" opacity=".5"/><circle cx="14" cy="15" r=".7" fill="#7a5638" opacity=".4"/></pattern>`,
  };
  return p[kind] ? [p[kind], `url(#${id})`] : ["", paper];
}
/** Returns [box, lid] image URLs for a present. */
export function present(id: string, tint = ""): [string, string] {
  const key = "gift" + id + tint;
  if (cache.has(key)) return JSON.parse(cache.get(key)!);
  const w = wraps.find((w) => w.id === id) ?? wraps[0];
  const [def, fill] = motif(w.motif, tint || w.paper);
  const wobble = `<filter id="o"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="1" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5"/></filter>`;
  const twine = w.motif === "twine";
  const box = svg(
    "0 0 100 100",
    `<defs>${def}${wobble}</defs><g filter="url(#o)"><rect x="12" y="40" width="76" height="56" rx="2" fill="${fill}"/>
<rect x="12" y="40" width="76" height="8" fill="#000" opacity=".18"/>
<rect x="${twine ? 48.5 : 44}" y="40" width="${twine ? 3 : 12}" height="56" fill="${w.ribbon}"/>
${twine ? `<rect x="12" y="66" width="76" height="3" fill="${w.ribbon}"/>` : ""}</g>`,
  );
  const bow = twine
    ? `<path d="M50 26c-10-12-24-6-16 2s16-2 16-2c0 0 8 10 16 2s-6-14-16-2Z" fill="none" stroke="${w.ribbon}" stroke-width="2.5"/><path d="M46 22l-6 6M54 22l6 6" stroke="#5e7f5a" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="24" r="3" fill="#c4453c"/>`
    : `<path d="M50 26C36 6 20 14 30 24s20 2 20 2Z" fill="${w.ribbon}"/><path d="M50 26C64 6 80 14 70 24s-20 2-20 2Z" fill="${w.ribbon}"/><path d="M50 26 40 40M50 26l10 14" stroke="${w.ribbon}" stroke-width="5"/><circle cx="50" cy="26" r="5" fill="${w.ribbon}"/><path d="M42 16c4 2 6 6 7 9" stroke="#000" stroke-opacity=".2" fill="none"/>`;
  const lid = svg(
    "0 0 100 100",
    `<defs>${def}${wobble}</defs><g filter="url(#o)"><rect x="6" y="27" width="88" height="17" rx="2" fill="${fill}"/>
<rect x="6" y="40" width="88" height="4" fill="#000" opacity=".15"/>
<rect x="${twine ? 48.5 : 44}" y="27" width="${twine ? 3 : 12}" height="17" fill="${w.ribbon}"/>${bow}</g>`,
  );
  const out: [string, string] = [uri(box), uri(lid)];
  cache.set(key, JSON.stringify(out));
  return out;
}

/* ───────── Backdrops ───────── */
const noise = (freq: string, slope: number, octaves = 3, extra = "") =>
  `url("${uri(
    svg(
      "0 0 240 240",
      `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.2 0 0 0 0 0.14 0 0 0 0 0.08 0 0 0 ${slope} -${slope / 2.6}"/></filter><rect width="240" height="240" filter="url(#n)"/>${extra}`,
    ),
  )}")`;
export const grain = noise("0.85", 0.38);
export const textures = [
  { id: "cardstock", name: "Cardstock", base: "#f6eedf", image: grain },
  {
    id: "kraft",
    name: "Kraft",
    base: "#c49a6c",
    image: noise("0.02 0.55", 1.4, 2) + "," + noise("0.9", 1.3),
  },
  {
    id: "linen",
    name: "Linen",
    base: "#ece2cf",
    image:
      "repeating-linear-gradient(0deg,#0000 0 2px,#5c442b14 2px 3px),repeating-linear-gradient(90deg,#0000 0 2px,#5c442b12 2px 3px)," +
      grain,
  },
  {
    id: "watercolour",
    name: "Watercolour paper",
    base: "#f3ebdd",
    image: noise("0.012", 0.9, 4) + "," + noise("0.7", 1.2),
  },
  {
    id: "felt",
    name: "Felt",
    base: "#9e2a35",
    image: noise("0.6", 2.2, 4),
  },
];
const tile = (w: number, body: string) =>
  `url("${uri(svg(`0 0 ${w} ${w}`, body))}")`;
export const patterns: {
  id: string;
  name: string;
  a: string;
  b: string;
  css: (a: string, b: string) => [string, string];
}[] = [
  {
    id: "plaid",
    name: "Plaid",
    a: "#9e2a35",
    b: "#2f5d50",
    css: (_a, b) => [
      `repeating-linear-gradient(0deg,#0000 0 18px,${b}88 18px 30px,#0000 30px 34px,#fff3 34px 36px,#0000 36px 48px),repeating-linear-gradient(90deg,#0000 0 18px,${b}88 18px 30px,#0000 30px 34px,#fff3 34px 36px,#0000 36px 48px),${grain}`,
      "auto",
    ],
  },
  {
    id: "gingham",
    name: "Gingham",
    a: "#f6eedf",
    b: "#e8a2a0",
    css: (_a, b) => [
      `linear-gradient(90deg,${b}88 50%,#0000 0),linear-gradient(${b}88 50%,#0000 0),${grain}`,
      "28px 28px,28px 28px,auto",
    ],
  },
  {
    id: "dots",
    name: "Polka",
    a: "#f6eedf",
    b: "#9e2a35",
    css: (_a, b) => [
      `radial-gradient(${b} 22%,#0000 24%),radial-gradient(${b} 22%,#0000 24%),${grain}`,
      "34px 34px,34px 34px,auto",
    ],
  },
  {
    id: "stripes",
    name: "Candy stripe",
    a: "#f6eedf",
    b: "#c4453c",
    css: (_a, b) => [
      `repeating-linear-gradient(45deg,${b} 0 14px,#0000 14px 30px),${grain}`,
      "auto",
    ],
  },
  {
    id: "snow",
    name: "Snowflakes",
    a: "#3d5a80",
    b: "#f6eedf",
    css: (_a, b) => [
      tile(
        60,
        `<g fill="none" stroke="${b}" stroke-width="1.4" stroke-linecap="round" opacity=".8"><g transform="translate(15 15)"><path d="M0-9V9M-8-4.5 8 4.5M-8 4.5 8-4.5M-2-7 0-5 2-7M-2 7 0 5 2 7"/></g><g transform="translate(45 45) scale(.6)"><path d="M0-9V9M-8-4.5 8 4.5M-8 4.5 8-4.5"/></g></g><circle cx="45" cy="14" r="1.4" fill="${b}"/><circle cx="12" cy="44" r="1" fill="${b}"/>`,
      ) +
        "," +
        grain,
      "70px 70px,auto",
    ],
  },
  {
    id: "hearts",
    name: "Hearts",
    a: "#f4c3c3",
    b: "#c4453c",
    css: (_a, b) => [
      tile(
        50,
        `<path fill="${b}" d="M12 20c-6-4-9-7-9-11a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 4-3 7-9 11Z"/><path fill="${b}" opacity=".5" transform="translate(25 25) scale(.7)" d="M12 20c-6-4-9-7-9-11a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 4-3 7-9 11Z"/>`,
      ) +
        "," +
        grain,
      "56px 56px,auto",
    ],
  },
  {
    id: "stars",
    name: "Stars",
    a: "#2b2d4a",
    b: "#f2c48d",
    css: (_a, b) => [
      tile(
        64,
        `<path fill="${b}" d="M16 6l2.6 6.4 6.9.4-5.3 4.4 1.7 6.7L16 20.2l-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.4Z"/><circle cx="46" cy="44" r="1.6" fill="${b}"/><circle cx="50" cy="14" r="1" fill="${b}"/><circle cx="20" cy="50" r="1.2" fill="${b}"/>`,
      ) +
        "," +
        grain,
      "64px 64px,auto",
    ],
  },
];

const wc = (body: string, freq = "0.018") =>
  svg(
    "0 0 300 200",
    `<defs><filter id="w" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="3" seed="2" result="g"/><feColorMatrix in="g" type="saturate" values="0" result="gg"/><feComponentTransfer in="gg" result="gm"><feFuncR type="linear" slope=".35" intercept=".72"/><feFuncG type="linear" slope=".35" intercept=".72"/><feFuncB type="linear" slope=".35" intercept=".72"/></feComponentTransfer><feBlend in="d" in2="gm" mode="multiply"/></filter></defs><g filter="url(#w)">${body}</g>`,
    ` preserveAspectRatio="xMidYMid slice"`,
  );
function pineRow(y: number, h: number, color: string, n: number, seed: number) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = ((i * 337 + seed * 91) % 340) - 20,
      s = h * (0.7 + ((i * 7 + seed) % 5) / 10);
    out += `<path d="M${x} ${y - s}L${x + s * 0.32} ${y}H${x - s * 0.32}Z" fill="${color}"/><path d="M${x} ${y - s}l${s * 0.1} ${s * 0.28}h-${s * 0.2}Z" fill="#f4f1ea" opacity=".9"/>`;
  }
  return out;
}
function windows(seed: number) {
  let out = "",
    x = -5;
  let i = seed;
  while (x < 305) {
    const w = 18 + (i % 4) * 7,
      h = 50 + ((i * 37) % 70);
    out += `<rect x="${x}" y="${200 - h}" width="${w}" height="${h}" fill="${i % 2 ? "#232845" : "#2c3156"}"/>`;
    for (let wy = 200 - h + 6; wy < 192; wy += 9)
      for (let wx = x + 4; wx < x + w - 4; wx += 6)
        if ((wx * 13 + wy * 7 + i) % 5 < 2)
          out += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="#f6d27a" opacity=".9"/>`;
    x += w + 2;
    i++;
  }
  return out;
}
export const scenes = [
  { id: "village", name: "Starry village", css: "url(/night.png)" },
  { id: "theatre", name: "Theatre", css: "url(/theatre.png)" },
  {
    id: "pines",
    name: "Snowy pines",
    css: `url("${uri(
      wc(
        `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#3b4f75"/><stop offset=".7" stop-color="#c98f8f"/><stop offset="1" stop-color="#f0c7a2"/></linearGradient></defs><rect width="300" height="200" fill="url(#s)"/><circle cx="220" cy="48" r="16" fill="#f7ecd2"/><path d="M0 120Q60 95 120 115T300 105V200H0Z" fill="#6b7a99"/>${pineRow(150, 40, "#2f4b47", 14, 1)}<path d="M0 150Q80 135 160 150T300 140V200H0Z" fill="#e9eef3"/>${pineRow(185, 55, "#244a40", 9, 3)}<path d="M0 182Q90 170 180 184T300 178V200H0Z" fill="#f6f4ee"/>`,
      ),
    )}")`,
  },
  {
    id: "city",
    name: "City lights",
    css: `url("${uri(
      wc(
        `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#141b33"/><stop offset="1" stop-color="#4a3a6a"/></linearGradient></defs><rect width="300" height="200" fill="url(#s)"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 73) % 300}" cy="${(i * 41) % 110}" r="${i % 3 ? 0.7 : 1.3}" fill="#f7ecd2"/>`).join("")}<circle cx="60" cy="40" r="12" fill="#f7ecd2"/>${windows(3)}`,
        "0.03",
      ),
    )}")`,
  },
  {
    id: "sunset",
    name: "Sunset hills",
    css: `url("${uri(
      wc(
        `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#f3b48f"/><stop offset=".6" stop-color="#f6d6b0"/></linearGradient></defs><rect width="300" height="200" fill="url(#s)"/><circle cx="150" cy="110" r="34" fill="#fbe2a6"/><path d="M0 120Q70 90 150 118T300 100V200H0Z" fill="#d07a64"/><path d="M0 150Q90 120 190 150T300 140V200H0Z" fill="#9a5352"/><path d="M0 175Q120 155 220 178T300 172V200H0Z" fill="#5d3444"/>`,
      ),
    )}")`,
  },
  {
    id: "meadow",
    name: "Spring meadow",
    css: `url("${uri(
      wc(
        `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#bcd7e6"/><stop offset="1" stop-color="#f4ecd8"/></linearGradient></defs><rect width="300" height="200" fill="url(#s)"/><ellipse cx="70" cy="45" rx="30" ry="9" fill="#fff" opacity=".8"/><ellipse cx="220" cy="30" rx="36" ry="10" fill="#fff" opacity=".7"/><path d="M0 130Q80 100 160 128T300 115V200H0Z" fill="#9dbf8e"/><path d="M0 160Q100 135 200 160T300 150V200H0Z" fill="#6f9a6a"/>${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 89) % 300}" cy="${165 + ((i * 23) % 34)}" r="2" fill="${["#f4c3c3", "#fff", "#f6d27a"][i % 3]}"/>`).join("")}`,
      ),
    )}")`,
  },
  {
    id: "fireside",
    name: "Fireside",
    css: `url("${uri(
      wc(
        `<rect width="300" height="200" fill="#7b3b32"/>${Array.from({ length: 13 }, (_, r) => Array.from({ length: 11 }, (_, c) => `<rect x="${c * 30 - (r % 2) * 15}" y="${r * 16}" width="27" height="13" fill="${["#8e463a", "#9b5143", "#843f35"][(r + c) % 3]}"/>`).join("")).join("")}<rect x="60" y="70" width="180" height="20" fill="#5a3a2a"/><path d="M85 200V115a65 50 0 0 1 130 0V200Z" fill="#2a1a16"/><path d="M120 200c-10-30 10-40 18-60 4 18 18 24 14 44 10-8 10-20 8-28 14 18 16 36 6 44Z" fill="#f2a24a"/><path d="M135 200c-4-16 6-22 10-32 4 12 12 18 8 32Z" fill="#fbe2a6"/><rect x="40" y="188" width="220" height="12" fill="#3f2a20"/>`,
        "0.04",
      ),
    )}")`,
  },
];

/* ───────── Paper windows for the tunnel layers ───────── */
export const windowShapes = ["None", "Classic", "Arch", "Scallop", "Round"];
/** Mask image for a frame plane: solid paper with a window cut out. */
export function windowMask(shape: number, ratio: number, inset: number) {
  const W = 100,
    H = 100 / ratio,
    i = inset;
  let hole = `M${i} ${i}H${W - i}V${H - i}H${i}Z`;
  if (shape === 2) {
    const rx = (W - 2 * i) / 2,
      ry = Math.min(rx, (H - 2 * i) * 0.55);
    hole = `M${i} ${H - i}V${i + ry}A${rx} ${ry} 0 0 1 ${W - i} ${i + ry}V${H - i}Z`;
  }
  if (shape === 3) {
    const nx = Math.max(2, Math.round((W - 2 * i) / 7)),
      ny = Math.max(2, Math.round((H - 2 * i) / 7));
    const sx = (W - 2 * i) / nx / 2,
      sy = (H - 2 * i) / ny / 2;
    hole = `M${i} ${i}`;
    for (let k = 0; k < nx; k++) hole += `a${sx} ${sx} 0 0 0 ${sx * 2} 0`;
    for (let k = 0; k < ny; k++) hole += `a${sy} ${sy} 0 0 0 0 ${sy * 2}`;
    for (let k = 0; k < nx; k++) hole += `a${sx} ${sx} 0 0 0 -${sx * 2} 0`;
    for (let k = 0; k < ny; k++) hole += `a${sy} ${sy} 0 0 0 0 -${sy * 2}`;
    hole += "Z";
  }
  if (shape === 4)
    hole = `M${W / 2} ${i}a${W / 2 - i} ${H / 2 - i} 0 1 0 .01 0Z`;
  return `url("${uri(
    svg(
      `0 0 ${W} ${H}`,
      `<path fill-rule="evenodd" d="M0 0H${W}V${H}H0Z${hole}"/>`,
      ` preserveAspectRatio="none"`,
    ),
  )}")`;
}
