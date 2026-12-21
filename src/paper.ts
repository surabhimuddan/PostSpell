import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// All measurements are in book coordinates. The open spread is ten units wide.
export type Part = T.Object3D;
export const cream = "#ffedc7",
  ivory = "#fff9ea",
  gold = "#d99a45",
  ruby = "#a23240",
  teal = "#1f6264",
  navy = "#283552",
  lit = "#ffd066";
export const pi = Math.PI;
export function group(parent: Part, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function paper(
  parent: Part,
  geometry: T.BufferGeometry,
  color: string,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color,
      side: T.DoubleSide,
      roughness: 0.86,
      flatShading: true,
    }),
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
export function box(
  p: Part,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
) {
  return paper(p, new T.BoxGeometry(w, h, d), c, x, y, z);
}
export function drum(
  p: Part,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  c: string,
  top = r,
  sides = 12,
) {
  return paper(p, new T.CylinderGeometry(top, r, h, sides), c, x, y, z);
}
export function cut(
  p: Part,
  x: number,
  y: number,
  z: number,
  points: number[][],
  color: string,
  depth = 0.038,
) {
  const shape = new T.Shape(points.map(([a, b]) => new T.Vector2(a, b)));
  return paper(
    p,
    new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }),
    color,
    x,
    y,
    z,
  );
}
export function star(
  p: Part,
  x: number,
  y: number,
  z: number,
  r: number,
  c = gold,
) {
  return cut(
    p,
    x,
    y,
    z,
    Array.from({ length: 10 }, (_, i) => {
      const a = (pi * i) / 5,
        s = r * (i % 2 ? 0.45 : 1);
      return [s * Math.sin(a), s * Math.cos(a)];
    }),
    c,
  );
}
export function arch(
  p: Part,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  c: string,
) {
  return cut(
    p,
    x,
    y,
    z,
    [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h * 0.72],
      [w * 0.33, h * 0.9],
      [0, h],
      [-w * 0.33, h * 0.9],
      [-w / 2, h * 0.72],
    ],
    c,
    0.022,
  );
}
export function light(
  p: Part,
  x: number,
  y: number,
  z: number,
  w = 0.22,
  h = 0.45,
) {
  arch(p, x, y, z, w, h, navy);
  arch(p, x, y + 0.035, z + 0.024, w * 0.72, h * 0.82, lit);
  box(p, x, y + h * 0.4, z + 0.05, 0.02, h * 0.76, 0.015, navy);
  box(p, x, y + h * 0.42, z + 0.05, w * 0.85, 0.021, 0.015, navy);
  box(p, x, y, z + 0.045, w * 1.25, 0.045, 0.07, gold);
}
export function beam(
  p: Part,
  x: number,
  y: number,
  xx: number,
  yy: number,
  z: number,
  w: number,
  c: string,
) {
  const m = box(
    p,
    (x + xx) / 2,
    (y + yy) / 2,
    z,
    Math.hypot(xx - x, yy - y),
    w,
    w,
    c,
  );
  m.rotation.z = Math.atan2(yy - y, xx - x);
  return m;
}
// Collapse static paper details into a single draw call for each moving hinge.
export function batch(g: T.Group) {
  const parts: T.BufferGeometry[] = [];
  for (const child of [...g.children]) {
    if (
      !(child instanceof T.Mesh) ||
      child.material.map ||
      child.material.vertexColors
    )
      continue;
    child.updateMatrix();
    const geo: T.BufferGeometry = child.geometry.index
      ? child.geometry.toNonIndexed()
      : child.geometry;
    geo.applyMatrix4(child.matrix);
    geo.deleteAttribute("uv");
    const rgb = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3)
      child.material.color.toArray(rgb, i);
    geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(geo);
    g.remove(child);
    child.geometry.dispose();
    child.material.dispose();
  }
  if (!parts.length) return;
  const mesh = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      side: T.DoubleSide,
    }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  g.add(mesh);
  parts.forEach((m) => m.dispose());
}
