import * as T from "three";
import {
  group,
  batch,
  box,
  beam,
  cut,
  drum,
  star,
  pi,
  cream,
  ivory,
  ruby,
  teal,
  gold,
} from "./paper";
type Panel = T.Group;
type Hinge = (
  x: number,
  z: number,
  start: number,
  build: (g: Panel) => void,
  y?: number,
) => void;
const { sin, cos } = Math;
const pink = "#ed8397",
  orange = "#eb692d",
  wine = "#952740";
const spectrum = [
  ruby,
  "#fa8461",
  gold,
  "#ffce5e",
  "#57b1a1",
  teal,
  "#8078b3",
  pink,
];
function candle(
  g: Panel,
  x: number,
  y: number,
  z: number,
  h: number,
  c: string,
) {
  drum(g, x, y + h / 2, z, 0.049, h, c);
  drum(g, x, y + h, z, 0.025, 0.14, "#58312a");
  drum(g, x, y + h + 0.135, z, 0.085, 0.145, orange, 0.104);
  drum(g, x, y + h + 0.285, z, 0.104, 0.16, "#ffcf43", 0.005);
  drum(g, x, y + h + 0.152, z + 0.063, 0.056, 0.155, "#fff594", 0);
}
// Each petal curls around a deeper, darker centre.
function rose(
  g: Panel,
  x: number,
  y: number,
  z: number,
  r: number,
  apricot = false,
) {
  const bud = group(g, x, y, z);
  bud.scale.setScalar(r);
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4,
      d = 1 - j / 16;
    const petal = drum(
      bud,
      d * 0.63 * cos(a),
      d * 0.63 * sin(a),
      j * 0.029,
      d * 0.68,
      0.14,
      (apricot
        ? ["#ffba76", "#ff8f43", orange, "#b63922"]
        : ["#ffb1c0", "#ef708b", "#d5395d", wine])[Math.floor(j / 4)],
      d * 0.61,
      8,
    );
    petal.rotation.set(0, 0, a);
    petal.rotateX(1.16);
    petal.scale.z = 1.12;
  }
  batch(bud);
}
function banner(g: Panel, word: string, y: number) {
  const step = 4.28 / word.length;
  for (let i = 0; i < word.length; i++) {
    const x = (i - (word.length - 1) / 2) * step,
      h = y + x * x * 0.078;
    beam(
      g,
      x - step / 2,
      y + (x - step / 2) ** 2 * 0.078,
      x + step / 2,
      y + (x + step / 2) ** 2 * 0.078,
      0,
      0.028,
      gold,
    );
    cut(
      g,
      x,
      h,
      0,
      [
        [-step * 0.47, 0],
        [step * 0.47, 0],
        [0, -0.68],
      ],
      i % 2 ? ruby : "#d25860",
    );
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext("2d")!;
    ctx.font = "bold 88px Georgia";
    ctx.fillStyle = ivory;
    ctx.textAlign = "center";
    ctx.fillText(word[i], 48, 80);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const letter = new T.Mesh(
      new T.PlaneGeometry(0.29, 0.31),
      new T.MeshBasicMaterial({ map, transparent: true }),
    );
    letter.position.set(x, h - 0.21, 0.045);
    g.add(letter);
  }
}
function surprise(hinge: Hinge) {
  hinge(0, -2.16, 0.33, (g) => {
    box(g, 0, 1.8, 0, 5.14, 3.6, 0.084, teal);
    for (const s of [-1, 1]) {
      const wing = group(g, s * 2.53, 0, 0);
      wing.rotation.y = -s * 0.72;
      box(wing, s * 0.96, 1.8, 0, 1.92, 3.6, 0.08, "#34797b");
      for (let i = 0; i < 4; i++)
        star(
          wing,
          s * (0.58 + (i % 2) * 0.73),
          0.62 + i * 0.79,
          0.058,
          0.24,
          i % 2 ? cream : gold,
        );
      for (const x of [0.09, 1.84])
        box(wing, x * s, 1.8, 0.05, 0.025, 3.48, 0.025, gold);
      batch(wing);
    }
  });
  hinge(0, -1.79, 0.46, (g) => {
    banner(g, "HAPPY", 3.64);
    banner(g, "BIRTHDAY", 2.94);
    for (const s of [-1, 1]) {
      box(g, s * 2.18, 2, 0, 0.045, 4, 0.05, gold);
      star(g, s * 2.18, 4, 0, 0.2);
    }
  });
  hinge(0, 0.05, 0.54, (g) => {
    drum(g, 0, 0.08, 0, 1.61, 0.12, gold, 1.61, 48);
    drum(g, 0, 0.6, 0, 1.4, 1, ivory, 1.4, 48);
    drum(g, 0, 0.62, 0, 1.415, 0.24, ruby, 1.415, 48);
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12;
      drum(g, 1.31 * cos(a), 1.1, 1.31 * sin(a), 0.18, 0.29, cream, 0.054, 7);
      if (i % 3 === 0) rose(g, 0.96 * cos(a), 1.22, 0.96 * sin(a), 0.19);
    }
    candle(g, 0, 1.1, 0, 1, pink);
  });
  for (const s of [-1, 1])
    hinge(s * 2.77, 0.32, 0.62, (g) => {
      box(g, 0, 0.54, 0, 1.06, 1.08, 1.06, cream);
      for (let i = -2; i <= 2; i++)
        box(g, i * 0.19, 0.53, 0.54, 0.054, 1.04, 0.02, ruby);
      box(g, 0, 1, 0, 1.16, 0.19, 1.16, ruby);
      box(g, 0, 0.57, 0.59, 0.165, 1.14, 0.025, gold);
      for (const q of [-1, 1])
        box(g, 0.16 * q, 1.21, 0, 0.46, 0.14, 0.15, gold).rotation.z = q * 0.48;
    });
}
function slice(hinge: Hinge) {
  // Wedge-shaped pleats fold up in sequence around the missing slice.
  const count = 32,
    step = (pi * 1.73) / count;
  for (let i = 0; i < count; i++) {
    const a = 0.01 - i * step;
    hinge(0, -0.22, 0.34 + i * 0.009, (g) => {
      const wedge = group(g);
      wedge.rotation.y = a;
      for (const y of [0.05, 1.34]) {
        const panel = cut(
          wedge,
          0,
          y,
          0,
          [
            [0, 0],
            [0, 1.92],
            [-1.92 * sin(step), 1.92 * cos(step)],
          ],
          cream,
          0.055,
        );
        panel.rotation.x = pi / 2;
      }
      const fold = group(wedge);
      fold.rotation.y = -step / 2;
      box(fold, 0, 0.67, 1.83, 0.31, 1.3, 0.09, spectrum[i % 8]).rotation.y =
        (i % 2 ? 1 : -1) * 0.21;
      if (i === 0 || i === count - 1) {
        const wall = group(wedge);
        wall.rotation.y = i === 0 ? 0 : -step;
        box(wall, 0, 0.67, 0.95, 0.05, 1.3, 1.9, "#facd85");
        for (const y of [0.35, 0.87])
          box(wall, 0, y, 0.95, 0.06, 0.115, 1.9, ruby);
        batch(wall);
      }
      batch(fold);
      batch(wedge);
    });
  }
  hinge(
    0,
    -0.22,
    0.65,
    (g) => {
      for (let j = -1; j <= 1; j++)
        candle(
          g,
          j * 0.74,
          0,
          -0.38 + j * j * 0.39,
          1.45 - j * j * 0.42,
          spectrum[4 + j * 2],
        );
    },
    1.34,
  );
}
function patisserie(hinge: Hinge) {
  for (let i = 0; i < 3; i++)
    hinge(
      0,
      -0.4,
      0.36 + i * 0.092,
      (g) => {
        const r = 1.82 - i * 0.405,
          c = ["#b83c20", "#ea632d", "#ffa459"][i];
        drum(g, 0, 0.47, 0, r, 0.94, c, r, 56);
        drum(g, 0, 0.93, 0, r + 0.023, 0.068, "#ffc488", r + 0.023, 56);
        for (let j = 0; j < 48; j++) {
          const a = (j * pi) / 24;
          for (const k of [0, 1]) {
            const band = box(
              g,
              r * sin(a),
              0.29 + 0.37 * k + 0.154 * cos(3 * a + i),
              r * cos(a),
              r * 0.15,
              0.146,
              0.061,
              k ? "#ffab66" : "#fa8446",
            );
            band.rotation.y = a;
            band.rotateZ((-0.46 * sin(3 * a + i)) / r);
          }
          if (j % 12 === 0) {
            const b = a + i * 0.61 + 0.43;
            rose(g, r * sin(b), 0.32, r * cos(b), 0.34, true);
            const x = r * sin(b + 0.43),
              z = r * cos(b + 0.43);
            for (const k of [-1, 0, 1])
              drum(g, x, 0.21 + k * 0.087, z, 0.19, 0.088, k ? orange : cream);
          }
        }
        if (i === 2)
          for (let j = -2; j <= 2; j++) {
            candle(
              g,
              j * 0.361,
              0.95,
              -0.18 + 0.17 * cos(j * 2),
              1.22 - 0.11 * Math.abs(j),
              gold,
            );
            rose(g, j * 0.345, 1.09, 0.54 - 0.09 * j * j, 0.24, true);
          }
      },
      i * 0.965,
    );
}
function bouquet(hinge: Hinge) {
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.47,
      h = 3.9 - 0.052 * i * i + (i % 2 === 0 ? 0.39 : 0);
    hinge(0, -1.22 + Math.abs(i) * 0.23, 0.35 + Math.abs(i) * 0.038, (g) => {
      beam(g, 0, 0, x, h, 0, 0.067, teal);
      for (const s of [-1, 1])
        cut(
          g,
          x * 0.78,
          h * 0.78,
          0.01,
          [
            [0, 0],
            [s * 0.47, 0.55],
            [s * 0.42, 0.18],
            [s * 0.21, 0.03],
          ],
          s === 1 ? teal : "#66966e",
        );
      rose(g, x, h, 0, i % 2 === 0 ? 0.44 : 0.345);
    });
  }
  hinge(0, 0.57, 0.58, (g) => {
    for (const s of [-1, 1]) {
      cut(
        g,
        0,
        0,
        0,
        [
          [0, 0],
          [s * 0.68, 0.06],
          [s * 1.46, 2.19],
          [0, 1.92],
        ],
        cream,
      );
      cut(
        g,
        0,
        0,
        0.053,
        [
          [0, 0],
          [s * 0.58, 0.038],
          [s * 1.28, 1.94],
          [0, 1.18],
        ],
        s === 1 ? "#ffbbca" : "#ffe1e1",
      );
      cut(
        g,
        0,
        0.98,
        0.135,
        [
          [0, 0],
          [s * 1.39, -0.84],
          [s * 1.22, -0.42],
          [s * 1.67, -0.46],
          [s * 1.04, -0.04],
        ],
        wine,
      );
      for (const [n, c] of [wine, pink, ruby].entries()) {
        const k = 1 - n * 0.115;
        cut(
          g,
          0,
          1,
          0.19 + n * 0.048,
          [
            [0, 0],
            [s * 1.24 * k, 0.69 * k],
            [s * 1.58 * k, 0.59 * k],
            [s * 1.64 * k, 0.22 * k],
            [s * 1.23 * k, -0.18 * k],
          ],
          c,
        );
      }
    }
    rose(g, 0, 1, 0.41, 0.31);
  });
}
export function celebration(id: number, hinge: Hinge) {
  [surprise, slice, patisserie, bouquet][id - 6](hinge);
}
