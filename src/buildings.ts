import {
  type Part,
  box,
  cut,
  drum,
  star,
  beam,
  light,
  arch,
  cream,
  ivory,
  gold,
  ruby,
  teal,
  navy,
  lit,
  pi,
} from "./paper";

export function tower(p: Part, h: number, r: number, c: string) {
  drum(p, 0, h / 2, 0, r, h, cream, r, 8);
  for (const y of [0.14, h * 0.58, h - 0.05])
    drum(p, 0, y, 0, r * 1.12, 0.09, gold, r * 1.12, 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * pi) / 4;
    box(
      p,
      Math.sin(a) * r * 0.93,
      h * 0.51,
      Math.cos(a) * r * 0.93,
      0.034,
      h,
      0.034,
      gold,
    );
  }
  for (let j = 0; j < 2; j++) {
    const y = h + r * (0.43 + 0.68 * j);
    drum(
      p,
      0,
      y,
      0,
      r * (1.22 - 0.33 * j),
      0.054,
      gold,
      r * (1.2 - 0.33 * j),
      8,
    );
  }
  for (const y of [0.22, h * 0.63]) light(p, 0, y, r, 0.29, h * 0.27);
  drum(p, 0, h + r * 1.36, 0, r * 1.36, r * 2.72, c, 0, 8);
  drum(p, 0, h + 0.09, 0, r * 1.44, 0.12, ivory, r * 1.25, 8);
  drum(p, 0, h + r * 2.74, 0, 0.055, 0.48, gold, 0.024);
  star(p, 0, h + r * 2.74 + 0.24, 0, 0.17);
}
export function hall(p: Part) {
  box(p, 0, 1, 0, 2.55, 2, 1.15, ivory);
  for (let j = 0; j < 3; j++)
    box(p, 0, 0.15 + j * 0.86, 0, 2.68, 0.08, 1.22, gold);
  for (let i = -4; i <= 4; i++) {
    box(p, i * 0.292, 2.09, 0, 0.16, 0.24, 1.14, cream);
    light(p, i * 0.26, 1.23, 0.58, 0.18, 0.47);
  }
  arch(p, 0, 0, 0.61, 1.09, 1.31, gold);
  arch(p, 0, 0, 0.64, 0.88, 1.16, navy);
  for (let i = 0; i < 9; i++)
    box(p, 0, 0.1 + (i * 0.51) / 9, 1.25 - i * 0.076, 1.1, 0.09, 0.11, cream);
  for (const s of [-1, 1]) {
    light(p, s * 0.84, 0.39, 0.59, 0.29, 0.54);
    box(p, s * 0.64, 0.54, 0.62, 0.08, 1.08, 0.14, cream);
  }
  star(p, 0, 1.14, 0.69, 0.15);
}
export function cottage(p: Part, c: string) {
  box(p, 0, 0.45, 0, 1.2, 0.9, 0.9, c);
  cut(
    p,
    0,
    0.9,
    -0.45,
    [
      [-0.6, 0],
      [0, 0.68],
      [0.6, 0],
    ],
    cream,
    0.9,
  );
  for (const s of [-1, 1]) {
    const roof = box(p, s * 0.34, 1.23, 0, 1.05, 0.105, 1.13, navy);
    roof.rotation.z = -s * 0.81;
    beam(p, 0, 1.64, s * 0.72, 0.88, 0.58, 0.08, ivory);
    light(p, s * 0.37, 0.28, 0.46, 0.21, 0.33);
  }
  arch(p, 0, 0, 0.46, 0.31, 0.62, teal);
  light(p, 0, 1.01, 0.46, 0.18, 0.23);
  box(p, 0.39, 1.46, -0.2, 0.18, 0.65, 0.19, ruby);
}
export function pine(p: Part, h: number, c: string) {
  box(p, 0, 0.21, 0, 0.105, 0.42, 0.1, "#704434");
  for (let j = 0; j < 3; j++) {
    const y = h * (0.12 + 0.21 * j),
      r = h * (0.28 - 0.047 * j);
    drum(p, 0, y + h * 0.24, 0, r, h * 0.48, c, 0, 7);
    drum(p, 0, y + h * 0.31, 0, r * 0.74, h * 0.35, ivory, 0, 7);
  }
}
export function bridge(p: Part, c: string) {
  for (let i = -6; i <= 6; i++) {
    const y = 0.42 - i * i * 0.009;
    box(p, i * 0.18, y, 0, 0.185, 0.09, 0.58, cream);
    for (const s of [-1, 1]) {
      box(p, i * 0.18, y + 0.15, s * 0.28, 0.038, 0.36, 0.038, c);
      box(
        p,
        i * 0.18,
        y + 0.33,
        s * 0.28,
        0.196,
        0.046,
        0.05,
        gold,
      ).rotation.z = -i * 0.1;
    }
  }
}
export function houseFloor(p: Part, level: number) {
  const width = level === 2 ? 3.5 : 4.3;
  for (let j = -6; j <= 6; j++)
    box(p, j * 0.24, 0.62, -0.668, 0.02, 1.12, 0.018, cream);
  box(p, 0, 0.045, 0, width, 0.09, 1.52, cream);
  box(
    p,
    0,
    0.61,
    -0.72,
    width,
    1.22,
    0.08,
    ["#ab5042", "#577579", "#d59051"][level],
  );
  for (const x of [-width / 2, 0, width / 2])
    box(p, x, 0.63, 0, 0.095, 1.26, 1.5, cream);
  for (const x of [-1.1, 0.97]) light(p, x, 0.4, -0.66, 0.48, 0.67);
  if (level === 0) {
    for (let j = -1; j <= 1; j++) {
      box(p, -1 + j * 0.33, 0.85, 0.01, 0.16, 0.31, 0.12, ruby);
      box(p, -1 + j * 0.33, 0.99, 0.01, 0.18, 0.07, 0.14, ivory);
    }
    box(p, -1, 0.35, 0.13, 1.17, 0.53, 0.44, "#86422e");
    box(p, -1, 0.65, 0.12, 1.37, 0.1, 0.58, ivory);
    arch(p, -1, 0.1, 0.375, 0.65, 0.47, navy);
    star(p, -1, 0.31, 0.42, 0.2, lit);
    box(p, -1, 0.95, -0.34, 0.39, 0.53, 0.29, navy);
    for (let i = 0; i < 3; i++)
      drum(p, 1, 0.39 + i * 0.25, 0.15, 0.43 - i * 0.07, 0.61, teal, 0, 7);
    star(p, 1, 1.16, 0.16, 0.12);
  } else {
    for (let i = 0; i < 9; i++) {
      const x = (level === 1 ? 1 : -1) * (0.21 + i * 0.18);
      box(p, x, 0.12 + i * 0.116, 0.36, 0.2, 0.1, 0.61, cream);
      box(p, x, 0.32 + i * 0.116, 0.65, 0.033, 0.42, 0.036, gold);
    }
    const x = level === 1 ? -1 : 1;
    box(p, x, 0.47, 0.11, 1.32, 0.09, 0.58, cream);
    for (let j = -1; j <= 1; j++)
      box(
        p,
        x + j * 0.36,
        0.65,
        0.08,
        0.19,
        0.31,
        level === 2 ? 0.35 : 0.17,
        [teal, ruby, gold][j + 1],
      );
    for (const s of [-1, 1])
      box(p, x + s * 0.49, 0.26, 0.1, 0.085, 0.5, 0.28, navy);
  }
}
export function attic(p: Part) {
  cut(
    p,
    0,
    0,
    -0.74,
    [
      [-1.87, 0],
      [0, 1.05],
      [1.87, 0],
    ],
    ruby,
    1.5,
  );
  for (const s of [-1, 1])
    box(p, s * 0.99, 0.55, 0, 2.36, 0.15, 1.72, navy).rotation.z = -s * 0.52;
  light(p, 0, 0.08, 0.77, 0.5, 0.7);
  box(p, 1.26, 0.7, -0.33, 0.35, 1.4, 0.35, ruby);
}
export function pagoda(p: Part) {
  for (let n = 0; n < 4; n++) {
    const w = 1.4 - n * 0.21,
      y = n * 0.83;
    for (const s of [-1, 1]) {
      drum(p, s * w * 0.99, y + 0.42, w * 0.86, 0.11, 0.26, "#ea5236");
      beam(
        p,
        s * w * 0.99,
        y + 0.45,
        s * w * 0.99,
        y + 0.78,
        w * 0.86,
        0.026,
        gold,
      );
    }
    box(p, 0, y + 0.36, 0, w * 1.45, 0.73, w, ruby);
    for (const s of [-1, 1])
      box(p, s * w * 0.71, y + 0.4, w * 0.5, 0.082, 0.78, 0.1, gold);
    for (let i = -1; i <= 1; i++)
      light(p, i * w * 0.38, y + 0.13, w * 0.5, 0.21, 0.41);
    drum(p, 0, y + 0.92, 0, w * 1.47, 0.55, teal, w * 0.45, 4).rotation.y =
      pi / 4;
    for (const s of [-1, 1])
      beam(p, s * w * 0.79, y + 0.66, s * w * 1.22, y + 0.91, w, 0.07, gold);
  }
  drum(p, 0, 3.83, 0, 0.12, 1.04, gold, 0);
}
export function cake(p: Part) {
  for (let i = 0; i < 3; i++) {
    const r = 1.57 - i * 0.37,
      y = i * 0.71;
    drum(p, 0, y + 0.35, 0, r, 0.7, i === 1 ? cream : "#ec9297", r, 36);
    drum(p, 0, y + 0.67, 0, r + 0.048, 0.11, ivory, r + 0.048, 36);
    drum(p, 0, y + 0.065, 0, r + 0.025, 0.068, gold, r + 0.025, 36);
    for (let j = 0; j < 24; j++) {
      const a = (pi * j) / 12,
        x = r * Math.sin(a),
        z = r * Math.cos(a);
      drum(p, x, y + 0.57, z, 0.091, 0.23, ivory, 0.115, 6);
      if (j % 2 === 0) drum(p, x, y + 0.31, z, 0.055, 0.105, ruby, 0.07, 6);
    }
  }
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.32,
      z = (j % 2) * 0.34;
    drum(p, x, 2.5, z, 0.069, 0.8, j % 2 ? teal : ruby);
    drum(p, x, 3.05, z, 0.108, 0.31, lit, 0.005, 7);
  }
}
