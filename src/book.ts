import { stationery, printPiece } from "./prints";
import { wraps } from "./art";
import { celebration } from "./celebrations";
import { populate } from "./life";
import { hasWater } from "./card";
import * as T from "three";
import { type Card } from "./card";
import {
  group,
  box,
  drum,
  star,
  arch,
  beam,
  cut,
  batch,
  pi,
  cream,
  ivory,
  navy,
  teal,
  ruby,
  gold,
} from "./paper";
import {
  tower,
  hall,
  houseFloor,
  attic,
  bridge,
  cottage,
  pagoda,
  pine,
  cake,
} from "./buildings";
import { sticker } from "./art";

export function modelId(card: Card) {
  return (
    card.structure ??
    { Castle: 0, Dollhouse: 1, Cake: 2, Garden: 3, Valentine: 4, Pavilion: 5 }[
      card.coverArt?.slice(3) ?? ""
    ] ??
    0
  );
}
const smooth = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

function print(text: string, ink: string, font = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 112;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = ink;
  ctx.font =
    "italic bold 70px " +
    ["Georgia", "Caveat", "Cormorant Garamond", "DM Sans"][font];
  ctx.textAlign = "center";
  ctx.fillText(text, 512, 78, 970);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function construct(scene: T.Scene, card: Card, refresh: () => void) {
  const id = modelId(card),
    root = group(scene),
    left = group(root),
    right = group(root);
  const motions: ((v: number) => void)[] = [];
  const gifts: T.Group[] = [];
  const depth = card.shape === 0 ? 7.2 : card.shape === 1 ? 5.5 : 6.6;
  const ink = card.paper,
    leaf = id < 2 ? "#fff0d8" : id === 3 ? "#ffe8c6" : "#ffe8e0";
  const sheet = (g: T.Group, side: number) => {
    const x = side * 2.5;
    box(g, x, -0.175, 0, 5.04, 0.15, depth + 0.17, ink);
    box(g, x, -0.085, 0, 4.91, 0.13, depth, cream);
    box(g, x, -0.015, 0, 4.91, 0.035, depth, leaf);
    for (const z of [-1, 1]) {
      box(g, x, 0.009, z * (depth / 2 - 0.18), 4.62, 0.012, 0.023, gold);
      box(g, x, 0.009, z * (depth / 2 - 0.25), 4.56, 0.01, 0.012, gold);
      const mark = star(
        g,
        side * 4.52,
        0.02,
        z * (depth / 2 - 0.49),
        0.21,
        ink,
      );
      mark.rotation.x = -pi / 2;
    }
    for (const edge of [0.2, 4.8])
      box(g, side * edge, 0.009, 0, 0.022, 0.012, depth - 0.36, gold);
    for (let i = 0; i < 6; i++)
      box(
        g,
        side * (4.954 - i * 0.006),
        -0.115 + i * 0.016,
        0,
        0.008,
        0.008,
        depth,
        i % 2 ? gold : ivory,
      );
    batch(g);
  };
  sheet(left, -1);
  sheet(right, 1);
  const loader = new T.TextureLoader();
  function label(
    g: T.Group,
    map: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        side: T.DoubleSide,
        alphaTest: 0.04,
      }),
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }

  const spread = stationery(card, refresh);
  for (const side of [-1, 1]) {
    const page = label(
      side < 0 ? left : right,
      spread,
      side * 2.5,
      0.004,
      0,
      4.9,
      depth - 0.02,
    );
    page.rotation.x = -pi / 2;
    page.material.opacity = card.bg.startsWith("p:") ? 0.52 : 0.86;

    page.renderOrder = -2;
    const uv = page.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setX(i, (uv.getX(i) + (side > 0 ? 1 : 0)) / 2);
  }
  const art =
    card.coverArt ||
    [
      "px:Castle",
      "px:Dollhouse",
      "px:Cake",
      "px:Garden",
      "px:Valentine",
      "px:Pavilion",
      "px:Cake",
      "px:Cake",
      "px:Cake",
      "px:Roses",
    ][id];
  const exterior = group(left, -2.5, -0.266, 0);
  exterior.rotation.x = pi / 2;
  exterior.rotation.z = pi;
  box(
    exterior,
    0,
    0,
    0,
    4.98,
    depth + 0.1,
    0.02,
    card.cover === 3 ? cream : card.coverColor || ink,
  );
  for (const s of [-1, 1]) {
    box(exterior, s * 2.27, 0, 0.02, 0.034, depth - 0.36, 0.02, gold);
    box(exterior, 0, s * (depth / 2 - 0.18), 0.02, 4.57, 0.04, 0.02, gold);
    for (const t of [-1, 1])
      star(exterior, s * 1.98, t * (depth / 2 - 0.52), 0.04, 0.16);
  }
  if (card.cover === 0) {
    const rim = drum(exterior, 0, 0.54, 0.038, 1.84, 0.023, gold, 1.84, 64);
    rim.rotation.x = pi / 2;
    drum(exterior, 0, 0.54, 0.056, 1.76, 0.02, cream, 1.76, 64).rotation.x =
      pi / 2;
  }
  if (card.cover === 4)
    for (let i = 0; i < 16; i++) {
      const a = (pi * i) / 8;
      star(
        exterior,
        1.88 * Math.cos(a),
        0.54 + 1.88 * Math.sin(a),
        0.04,
        i % 2 ? 0.063 : 0.125,
        gold,
      );
    }
  if (card.cover === 1)
    for (let k = 0; k < 10; k++)
      star(
        exterior,
        (k % 2 ? 1 : -1) * (1.88 + 0.12 * Math.sin(k)),
        (Math.floor(k / 2) - 2) * 0.84,
        0.03,
        k % 3 ? 0.075 : 0.125,
        cream,
      );
  if (card.cover === 2 || card.cover === 3)
    for (let k = 0; k < 18; k++)
      for (const s of [-1, 1])
        box(
          exterior,
          2.12 * s,
          (-0.45 + k / 19) * depth,
          0.035,
          0.075,
          0.16,
          0.015,
          k % 2 ? ruby : teal,
        ).rotation.z = -0.35;
  batch(exterior);
  label(exterior, loader.load(sticker(art), refresh), 0, 0.54, 0.075, 3.5, 3.5);
  label(
    exterior,
    print(
      card.title,
      card.cover === 3 ? card.coverColor || ink : ivory,
      card.coverFont,
    ),
    0,
    -1.72,
    0.08,
    4.35,
    0.52,
  );
  const caption = label(
    right,
    print(card.title, ink),
    2.45,
    0.036,
    depth / 2 - 0.59,
    3.64,
    0.43,
  );
  caption.rotation.x = -pi / 2;
  // Each hinged subassembly has a base position, a fold direction and a travel interval.
  function hinge(
    x: number,
    z: number,
    start: number,
    build: (g: T.Group) => void,
    y = 0,
    scale = 1,
  ) {
    const pivot = group(x < 0 ? left : right, x, 0, z),
      g = group(pivot);
    build(g);
    batch(g);
    // Compensate for the low edge of a tilted wall as it leaves its page.
    const bounds = new T.Box3().setFromObject(g);
    const foot = Math.max(0, x > 0 ? -bounds.min.x : bounds.max.x);
    motions.push((v) => {
      const t = smooth((v - start) / 0.32);
      pivot.visible = t > 0.002;

      pivot.rotation.z = (x > 0 ? 1 : -1) * (1 - t) * 1.48;
      const width = scale * (0.08 + 0.92 * t);
      pivot.position.y =
        y * t + 0.035 + Math.abs(Math.sin(pivot.rotation.z)) * foot * width;
      g.scale.set(
        width,
        scale * (0.34 + 0.66 * t),
        scale * (0.025 + 0.975 * t),
      );
    });
    return pivot;
  }
  // Landscape details hinge with their own half of the page.
  for (const side of [-1, 1]) {
    const page = side === 1 ? right : left;
    const inkLine = id < 2 ? "#e7b56f" : "#c88070";
    for (let i = 0; i < 13; i++) {
      const a = i / 12;
      const x = side * (0.55 + 3.72 * a);
      const z = 1.81 + 0.23 * Math.sin(a * 8);
      drum(page, x, 0.018, z, 0.115, 0.012, inkLine, 0.115, 6);
    }
    if (hasWater(id)) {
      const stream = cut(
        page,
        0,
        0.03,
        0,
        [
          [0, 0],
          [1 * side, -0.35],
          [2 * side, 0.68],
          [3 * side, 0.89],
          [4.74 * side, 0.28],
          [4.74 * side, 1.12],
          [3 * side, 1.51],
          [2 * side, 1.46],
          [1 * side, 0.9],
          [0, 1.48],
        ],
        id === 0 ? "#89c9c6" : "#65b7ba",
        0.009,
      );
      stream.rotation.x = pi / 2;
    }
    for (let i = 0; i < 6; i++) {
      const x = side * (0.75 + i * 0.66),
        z = 2.33 + 0.07 * Math.cos(i * 2);
      const petal = star(page, x, 0.035, z, 0.088, gold);
      petal.rotation.x = -pi / 2;
    }
    batch(page);
  }
  if (id >= 6) celebration(id, hinge);
  else if (id === 0) {
    hinge(0, -1.66, 0.37, (g) => tower(g, 3.12, 0.52, navy));
    hinge(0, -0.42, 0.49, hall);
    for (const s of [-1, 1]) {
      hinge(s * 1.38, -0.49, 0.43, (g) => tower(g, 2.07, 0.39, teal));
      hinge(s * 0.81, -1.61, 0.47, (g) => tower(g, 2.49, 0.34, ruby));
      hinge(s * 2.82, 0.68, 0.61, (g) =>
        cottage(g, s < 0 ? "#c97458" : "#96adb0"),
      ).rotation.y = -s * 0.45;
    }
    hinge(0, 1.12, 0.66, (g) => bridge(g, ruby));
  } else if (id === 1) {
    for (let i = 0; i < 3; i++)
      hinge(0, -0.7, 0.32 + i * 0.096, (g) => houseFloor(g, i), i * 1.23, 0.94);
    hinge(0, -0.7, 0.61, attic, 3.52, 0.94);
    hinge(-2.85, 1, 0.64, (g) => cottage(g, "#da7754"));
  } else if (id === 2) {
    hinge(0, -0.44, 0.43, cake);
    for (const s of [-1, 1])
      hinge(s * 2.4, -0.96, 0.46, (g) => {
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * 0.56,
            y = 2.38 + (i % 2) * 0.68;
          beam(g, 0, 0.2, x, y, 0, 0.018, gold);
          drum(
            g,
            x,
            y,
            0.06,
            0.384,
            0.67,
            [ruby, "#ffb88f", teal][i],
            0.26,
            10,
          );
          drum(
            g,
            x,
            y + 0.41,
            0.06,
            0.26,
            0.17,
            [ruby, "#ffb88f", teal][i],
            0.035,
            10,
          );
        }
      });
  } else if (id === 3) {
    hinge(0.68, -1.16, 0.39, pagoda);
    hinge(-1.86, 0.01, 0.53, (g) => cottage(g, ruby), 0, 1.22);
    hinge(-0.33, 1.31, 0.61, (g) => bridge(g, ruby), 0, 1.34);
    for (let j = -6; j <= 6; j++)
      hinge(
        -1.5,
        -2,
        0.38,
        (g) => {
          const a = j * 0.195;
          const point = (v: number) => [Math.sin(v) * 2.18, Math.cos(v) * 2.18];
          cut(
            g,
            0,
            0,
            0,
            [[0, 0], point(a - 0.1), point(a + 0.1)],
            j % 2 ? gold : cream,
          );
          beam(g, 0, 0, ...(point(a) as [number, number]), 0.04, 0.032, ruby);
        },
        0.83,
      );
  } else {
    for (const s of [-1, 1])
      hinge(s * 1.85, -0.65, 0.4, (g) => tower(g, 2.24, 0.4, ruby));
    hinge(0, -1.68, 0.35, (g) => {
      arch(g, 0, 0, 0, 2.9, 4.22, "#d17884");
      arch(g, 0, 0.1, 0.05, 2.57, 3.96, cream);
      arch(g, 0, 0.2, 0.08, 2.19, 3.64, teal);
      star(g, 0, 3.3, 0.13, 0.26);
      for (let n = -1; n <= 1; n++)
        box(g, n * 0.54, 1.84, 0.17, 0.06, 2.79, 0.05, gold);
    });
    hinge(0, -0.57, 0.51, (g) => {
      for (const s of [-1, 1]) {
        box(g, s * 1.55, 1.13, 0, 0.28, 2.26, 0.37, "#ec9999");
        beam(g, s * 1.9, 2.28, 0, 3.06, 0, 0.1, ruby);
      }
      box(g, 0, 2.27, 0, 3.96, 0.24, 0.44, cream);
      for (let n = -7; n <= 7; n++)
        box(g, n * 0.25, 2.27, 0.23, 0.105, 0.19, 0.03, n % 2 ? ruby : teal);
      star(g, 0, 2.69, 0.22, 0.25);
    });
    if (id === 5) hinge(0, 0.96, 0.65, (g) => bridge(g, teal));
    else
      hinge(0, 0.72, 0.62, (g) => {
        box(g, 0, 0.66, 0, 2.11, 1.31, 0.12, ivory);
        cut(
          g,
          0,
          0.02,
          0.075,
          [
            [-1, 1.25],
            [0, 0.42],
            [1, 1.25],
          ],
          "#efb69a",
        );
        drum(g, 0, 0.6, 0.15, 0.24, 0.1, ruby, 0.24, 18).rotation.x = pi / 2;
        star(g, 0, 0.6, 0.24, 0.15);
      });
  }
  for (const s of [-1, 1]) {
    for (let n = 0; n < (id === 6 ? 0 : id >= 7 ? 3 : 5); n++) {
      const x = s * (3.26 + (n % 2) * 0.66),
        z = -2 + n * 0.85;
      hinge(x, z, 0.4 + n * 0.052, (g) => {
        if (id < 2) pine(g, 2.58 - n * 0.36, n % 2 ? teal : "#245149");
        else {
          const h = 1.38 - 0.12 * n;
          beam(g, 0, 0, 0, h, 0, 0.046, teal);
          for (let j = 0; j < 7; j++) {
            const a = (j * pi * 2) / 7;
            drum(
              g,
              0.215 * Math.cos(a),
              h + 0.215 * Math.sin(a),
              0,
              0.152,
              0.07,
              n % 2 ? ruby : "#ea9797",
              0.16,
              6,
            ).rotation.x = pi / 2;
          }
          drum(g, 0, h, 0.075, 0.14, 0.06, gold).rotation.x = pi / 2;
          for (const q of [-1, 1])
            cut(
              g,
              0,
              0.31,
              0,
              [
                [0, 0],
                [q * 0.37, 0.38],
                [q * 0.07, 0.3],
              ],
              teal,
            );
        }
      });
    }
    for (let i = 0; i < (id === 6 ? 0 : 3); i++)
      hinge(s * (2.52 + i * 0.56), -2.32, 0.48 + i * 0.042, (g) => {
        const h = 3.48 - 0.32 * i;
        box(g, 0, h / 2, 0, 0.021, h, 0.025, gold);
        star(g, 0, h, 0, i === 0 ? 0.35 : 0.205);
      });
  }
  if (id === 0 || id === 1) {
    hinge(-2.15, -2.18, 0.41, (g) => {
      box(g, 0, 1.86, 0, 0.022, 3.72, 0.02, gold);
      const arc = [];
      for (let i = 0; i <= 22; i++) {
        const a = pi * 0.4 + (i * pi * 1.2) / 22;
        arc.push([0.56 * Math.cos(a), 0.56 * Math.sin(a)]);
      }
      for (let i = 0; i <= 22; i++) {
        const a = -pi * 0.57 - (i * pi * 0.86) / 22;
        arc.push([0.31 + 0.58 * Math.cos(a), 0.58 * Math.sin(a)]);
      }
      cut(g, 0, 3.86, 0, arc, "#ffe298");
    });
  }
  const pieces: T.Group[] = [];

  const fixed = motions.length;
  function decorate(items: Card["items"], ink: string) {
    // Editing a sticker must not rebuild the towers and scenery.
    for (const piece of pieces) {
      piece.removeFromParent();
      piece.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
    }
    pieces.length = 0;
    gifts.length = 0;
    motions.length = fixed;
    items.forEach((item, index) => {
      // The original six editions included flat copies of their buildings.
      if (
        card.structure === undefined &&
        item.kind === "sticker" &&
        [51, 22, 78, 14, 83].includes(item.x) &&
        item.src.startsWith("px:")
      )
        return;

      const x = (item.x - 50) * 0.085,
        z = (item.depth - 1.5) * 1.18 + (item.y - 50) * 0.012 + index * 0.002;
      const pivot = hinge(
        x,
        z,
        0.61,
        (g) => {
          if (item.kind === "gift") {
            const wrap = wraps.find((w) => w.id === item.src) ?? wraps[0];
            const paper = item.tint || wrap.paper,
              band = wrap.ribbon;
            box(g, 0, 0.34, 0, 0.7, 0.68, 0.66, paper);
            box(g, 0, 0.7, 0, 0.77, 0.13, 0.73, paper);
            box(g, 0, 0.39, 0, 0.13, 0.8, 0.76, band);
            box(g, 0, 0.39, 0, 0.78, 0.8, 0.11, band);
            for (const s of [-1, 1]) {
              beam(g, 0, 0.79, 0.21 * s, 0.94, 0, 0.09, band);
              for (let j = 0; j < 3; j++) {
                if (wrap.motif === "dots")
                  drum(
                    g,
                    0.21 * s,
                    0.115 + j * 0.196,
                    0.334,
                    0.034,
                    0.012,
                    band,
                  ).rotation.x = pi / 2;
                if (wrap.motif === "plaid")
                  box(g, 0, 0.115 + j * 0.196, 0.334, 0.7, 0.025, 0.012, band);
                if (wrap.motif === "stripe")
                  beam(
                    g,
                    0.08 * s,
                    0.03 + j * 0.194,
                    0.34 * s,
                    0.19 + j * 0.194,
                    0.34,
                    0.038,
                    band,
                  );
              }
            }
            g.rotation.y = (item.angle * pi) / 180;
          } else {
            const { map, ratio } = printPiece(item, ink, refresh);
            const w = Math.min(
                item.size *
                  (item.kind === "text"
                    ? item.frame === 1
                      ? 0.68
                      : 0.32
                    : 0.078),
                4 / ratio,
              ),
              h = w * ratio;
            const m = label(g, map, 0, h / 2, 0.055, w, h);
            m.rotation.z = (-item.angle * pi) / 180;
            m.position.y =
              (Math.abs(Math.sin(m.rotation.z)) * w +
                Math.abs(Math.cos(m.rotation.z)) * h) /
              2;
            if (item.flip) m.scale.x = -1;
          }
        },
        0,
        item.kind === "gift" ? item.size / 15 : 1,
      );
      if (item.kind === "gift" && item.flip) pivot.scale.x = -1;
      pivot.userData.index = index;
      pieces.push(pivot);
      if (item.kind === "gift") {
        pivot.userData.note = item.secret || "A little surprise for you";
        gifts.push(pivot);
      }
    });
  }
  decorate(card.items, card.ink);
  return {
    decorate,
    pieces,
    tick: populate(root, card, id, depth),
    root,
    gifts,
    pose(v: number) {
      const open = smooth(v / 0.64);
      left.rotation.z = -pi * (1 - open);
      root.position.x = -2.5 * (1 - open);
      root.position.y = 0.28;
      motions.forEach((fn) => fn(v));
    },
  };
}
