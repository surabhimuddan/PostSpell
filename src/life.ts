import { type Card, residents, hasWater } from "./card";
import {
  type Part,
  group,
  batch,
  box,
  drum,
  cut,
  pi,
  navy,
  teal,
  ruby,
  ivory,
  gold,
} from "./paper";

const { sin, cos, atan2 } = Math;
// Paths use book coordinates. The moving joints stay separate from the batched paper.
export function populate(root: Part, card: Card, id: number, depth: number) {
  const stage = group(root),
    flags = residents(card),
    ticks: ((t: number) => void)[] = [];
  stage.visible = false;
  for (const side of [-1, 1]) {
    if (flags & 1) {
      const person = group(stage),
        coat = side > 0 ? ruby : teal,
        skin = side > 0 ? "#f6bb88" : "#b77451";
      drum(person, 0, 0.29, 0, 0.114, 0.21, coat, 0.08);
      drum(person, 0, 0.46, 0, 0.083, 0.145, skin);
      drum(person, 0, 0.52, 0, 0.099, 0.075, navy, 0.083);
      drum(person, 0, 0.557, 0, 0.089, 0.052, coat, 0.05);
      drum(person, 0, 0.6, 0, 0.032, 0.04, ivory);
      drum(person, 0, 0.397, 0, 0.098, 0.045, gold);
      box(person, 0.04, 0.349, 0.089, 0.034, 0.11, 0.02, gold);
      for (const s of [-1, 1]) {
        box(person, s * 0.033, 0.469, 0.081, 0.014, 0.018, 0.008, navy);
        box(person, 0, 0.29 + s * 0.038, 0.104, 0.019, 0.019, 0.01, ivory);
      }
      const limbs = [-1, 1].map((s) => {
        const leg = group(person, 0.047 * s, 0.215),
          arm = group(person, 0.095 * s, 0.36);
        box(leg, 0, -0.093, 0, 0.055, 0.187, 0.064, navy);
        box(leg, 0, -0.18, 0.017, 0.064, 0.052, 0.108, "#50312b");
        box(arm, 0, -0.063, 0, 0.046, 0.132, 0.063, coat);
        box(arm, 0, -0.14, 0, 0.043, 0.035, 0.05, skin);
        batch(leg);
        batch(arm);
        return { leg, arm, s };
      });
      batch(person);
      ticks.push((t) => {
        const a = t * 0.43 + side * 1.6,
          stride = 0.53 * sin(t * 9) * Math.abs(cos(a));
        person.position.set(
          1.55 + 2.46 * sin(a),
          0.048 + 0.036 * Math.abs(stride),
          depth / 2 - 0.58 + side * 0.16 + 0.09 * cos(a),
        );
        person.rotation.y = atan2(cos(a), -0.18 * sin(a));
        for (const { leg, arm, s } of limbs) {
          leg.rotation.x = stride * s;
          arm.rotation.x = -stride * s;
        }
      });
    }
    if (flags & 2) {
      const fly = group(stage);
      box(fly, 0, 0, 0, 0.038, 0.035, 0.21, navy);
      const wings = [-1, 1].map((s) => {
        const wing = group(fly);
        for (const [x, z, r] of [
          [0.15, 0.065, 0.135],
          [0.116, -0.09, 0.093],
        ]) {
          for (const [y, k, c] of [
            [0, 1, navy],
            [0.009, 0.84, side > 0 ? "#ff9431" : "#50c2d3"],
            [0.018, 0.44, ivory],
          ] as const)
            drum(wing, x * s, y, z, r * k, 0.011, c, r * k, 8);
        }
        for (let j = 0; j < 3; j++)
          drum(
            wing,
            s * (0.26 - 0.02 * j),
            0.016,
            0.044 + j * 0.04,
            0.013,
            0.01,
            ivory,
          );
        box(fly, s * 0.03, 0, 0.129, 0.009, 0.009, 0.105, navy).rotation.y =
          s * 0.42;
        batch(wing);
        return wing;
      });
      batch(fly);
      ticks.push((t) => {
        const a = t * 0.75 + side;
        fly.position.set(
          side * (2.48 + 1.05 * cos(a)),
          1.83 + 0.5 * sin(a * 2) + 0.09 * sin(t * 4),
          0.46 + 1.23 * sin(a),
        );
        fly.rotation.y = atan2(-side * sin(a), cos(a));
        fly.rotation.x = 0.29 * cos(2 * a);
        wings[0].rotation.z = 0.48 + 0.65 * sin(t * 17);
        wings[1].rotation.z = -wings[0].rotation.z;
      });
    }
    if (flags & 4 && hasWater(id)) {
      const fish = group(stage),
        tail = group(fish, 0, 0, -0.145);
      drum(fish, 0, 0, 0, 0.096, 0.038, ivory).scale.z = 1.96;
      for (const s of [-1, 1]) {
        box(fish, s * 0.061, 0.025, 0.098, 0.022, 0.019, 0.03, navy);
        cut(
          fish,
          0,
          0,
          0,
          [
            [0, 0.069],
            [s * 0.148, -0.056],
            [s * 0.07, -0.074],
          ],
          gold,
          0.012,
        ).rotation.x = pi / 2;
        cut(
          tail,
          0,
          0,
          0,
          [
            [0, 0],
            [s * 0.102, 0.16],
            [0, 0.1],
          ],
          "#ef5725",
          0.016,
        ).rotation.x = -pi / 2;
      }
      for (const z of [-0.071, 0.068])
        drum(fish, 0.015, 0.021, z, 0.058, 0.015, "#ef5725");
      // A pair of short, curved paper ripples trails the fins.
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const ripple = box(
            fish,
            s * (0.177 + 0.011 * i * i),
            -0.015,
            -0.04 - i * 0.053,
            0.01,
            0.004,
            0.062,
            ivory,
          );
          ripple.rotation.y = -s * 0.32 * i;
        }
      batch(fish);
      batch(tail);
      ticks.push((t) => {
        const a = t * 0.86 + side,
          x = 4.01 + 0.44 * sin(a);
        fish.position.set(
          side * x,
          0.068,
          1.19 - 0.29 * (x - 3) + 0.129 * cos(a),
        );
        fish.rotation.y = atan2(
          side * 0.44 * cos(a),
          -0.128 * cos(a) - 0.129 * sin(a),
        );
        tail.rotation.y = 0.56 * sin(t * 9);
      });
    }
  }
  stage.traverse((o) => {
    o.castShadow = false;
  });
  return (t: number, v: number) => {
    stage.visible = v > 0.86 && ticks.length > 0;
    if (stage.visible) {
      stage.scale.y = Math.min(1, (v - 0.86) / 0.14);
      for (const tick of ticks) tick(t);
    }
    return stage.visible;
  };
}
