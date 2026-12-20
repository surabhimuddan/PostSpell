import { type Card, library, piece } from "./card";

// Small nearest-centroid intent model for devices without an installed language model.
const moods: [string, Partial<Card>][] = [
  [
    "warm cozy cosy vintage nostalgic classic traditional fireside candlelit rustic homey old fashioned romantic christmas",
    { table: 0, background: 4, color: 0, weather: 1, speed: 0.65 },
  ],
  [
    "dreamy ethereal magic magical celestial galaxy space starry cosmic night enchanted sparkling fantasy moonlight fairytale",
    { table: 4, background: 0, color: 2, weather: 2 },
  ],
  [
    "winter frozen ice icy frosty blue cold blizzard snowy snowfall arctic wintery",
    { table: 1, background: 0, color: 2, weather: 1 },
  ],
  [
    "woodland earthy natural outdoors forest emerald greenery botanical green nature",
    { table: 2, background: 1, color: 1, weather: 2 },
  ],
  [
    "soft pastel pink lavender cute sweet blush lilac purple princess whimsical",
    { table: 3, background: 3, color: 3, weather: 2 },
  ],
];
function mood(text: string) {
  const words = new Set(text.match(/[a-z]+/g));
  const ranked = moods
    .map(([examples, style]) => {
      const tokens = examples.split(" ");
      return {
        style,
        score:
          tokens.filter((w) => words.has(w)).length / Math.sqrt(tokens.length),
      };
    })
    .sort((a, b) => b.score - a.score);
  return ranked[0].score ? ranked[0].style : {};
}

type Session = { prompt: (s: string) => Promise<string>; destroy: () => void };
type DeviceAI = {
  availability: () => Promise<string>;
  create: () => Promise<Session>;
};
const model = (globalThis as typeof globalThis & { LanguageModel?: DeviceAI })
  .LanguageModel;
export async function mode() {
  try {
    return (await model?.availability()) ?? "unavailable";
  } catch {
    return "unavailable";
  }
}
export async function enableAI() {
  const session = await model?.create();
  session?.destroy();
  return mode();
}
export async function interpret(text: string) {
  try {
    if (model && (await model.availability()) === "available") {
      const session = await model.create();
      try {
        const answer = await session.prompt(
          'Translate this card design request into concise English editing commands separated by commas. No explanations. Keep quoted wording exact. Available: table walnut/midnight/pine/rose/starry, scene theatre/village/forest/velvet/dusk, binding garnet/teal/sapphire/plum, snow/fireflies/still, slow/quick, rectangle/arch/oval, add/remove/move/resize tree/deer/snowman/moon/gift/star left/right/top/bottom, title "text", greeting "text", signature "text". Request: ' +
            text,
        );
        if (answer.trim() && answer.length < 600)
          return { command: answer, engine: "On-device AI" };
      } finally {
        session.destroy();
      }
    }
  } catch {
    /* Local editing works when the browser model is offline. */
  }
  return { command: text, engine: "Local designer" };
}
export function design(card: Card, text: string) {
  const next = structuredClone(card);
  const clean = text
    .replace(
      /(title|cover|greeting|message|signature|sign)\s*(?:to|as|says?|reads?|:|=)?\s*["“]([^"”]+)["”]/gi,
      (_, key: string, value: string) => {
        const field = /title|cover/i.test(key)
          ? "title"
          : /sign/i.test(key)
            ? "from"
            : "note";
        next[field] = value.slice(0, { title: 36, from: 26, note: 48 }[field]);
        return "";
      },
    )
    .toLowerCase()
    .replace(/\b(one|two|three|four|five|six)\b/g, (w) =>
      String("zero one two three four five six".split(" ").indexOf(w)),
    );
  if (!/binding|table|scene|background|remove|delete/.test(clean))
    Object.assign(next, mood(clean));
  function choose(names: string[], current: number) {
    const index = names.findIndex((name) =>
      new RegExp("\\b(?:" + name + ")\\b").test(clean),
    );
    return index < 0 ? current : index;
  }
  next.table = choose(
    ["walnut|wooden|wood", "midnight", "pine", "rose", "starry"],
    next.table,
  );
  next.background = choose(
    ["village|van gogh", "forest", "velvet", "dusk|sunset", "theatre|theater"],
    next.background,
  );
  next.weather = choose(
    [
      "still|no snow|remove snow|no fireflies",
      "snow|snowing",
      "fireflies|sparkles",
    ],
    next.weather,
  );
  next.shape = choose(
    ["rectangle|rectangular", "arch|arched", "oval|round"],
    next.shape,
  );
  next.color = choose(
    ["garnet|red|burgundy", "teal|peacock", "sapphire|navy", "plum"],
    next.color,
  );
  if (/slow/.test(clean)) next.speed = 0.65;
  if (/quick|fast/.test(clean)) next.speed = 1.5;
  for (const part of clean.split(
    /[,.;]|\band then\b|\band (?=add|move|remove|make|delete|put)/,
  )) {
    for (const name of Object.keys(library)) {
      const alias: Record<string, string> = {
        Fir: "tree|fir",
        Deer: "deer|reindeer",
        Gift: "gift|present",
      };
      if (
        !new RegExp(
          "\\b(?:" + (alias[name] || name.toLowerCase()) + ")s?\\b",
        ).test(part)
      )
        continue;
      if (/\b(remove|delete|without|erase)\b/.test(part)) {
        next.items = next.items.filter((i) => i.src !== name);
        continue;
      }
      const add = /\b(add|put|place|include)\b/.test(part);
      const count = add
        ? Math.min(6, Number(part.match(/\b([1-9])\b/)?.[1] || 1))
        : 1;
      for (let n = 0; n < count; n++) {
        let item = add ? undefined : next.items.find((i) => i.src === name);
        if (!item) {
          if (next.items.length >= 24) break;
          const sky = name === "Moon" || name === "Star";
          item = piece(
            name,
            count > 1 ? 18 + (n * 64) / (count - 1) : name === "Deer" ? 74 : 50,
            sky ? 32 : 72,
            sky ? 12 : 23,
          );
          next.items.push(item);
        }
        if (/left/.test(part)) item.x = 22;
        if (/right/.test(part)) item.x = 78;
        if (/center|middle/.test(part)) item.x = 50;
        if (/top|higher/.test(part)) item.y = 28;
        if (/bottom|lower/.test(part)) item.y = 78;
        if (/big|large|huge|grow/.test(part))
          item.size = Math.min(65, Math.round(item.size * 1.35));
        if (/small|tiny|shrink/.test(part))
          item.size = Math.max(7, Math.round(item.size * 0.7));
      }
    }
  }
  return next;
}
