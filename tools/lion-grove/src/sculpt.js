// Shared sculpting primitives. Shapes are batched after posing to keep draw calls low.
import * as T from 'three';
import { materials } from './materials.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const vec = (x, y, z) => new T.Vector3(x, y, z);
export const clay = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.84,
  side: T.DoubleSide,
});
const sphere = new T.SphereGeometry(1, 24, 16);
export function group(parent, x = 0, y = 0, z = 0) {
  const result = new T.Group();
  result.position.set(x, y, z);
  parent.add(result);
  return result;
}
export function shape(parent, geometry, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const mesh = new T.Mesh(geometry, clay);
  mesh.userData.tint = color;
  mesh.userData.surface = geometry.userData.surface;
  if (['#84674d', '#856b4e', '#977451', '#855f45'].includes(color)) mesh.userData.surface = 'bark';
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}
export function egg(parent, color, x, y, z, sx, sy, sz) {
  return shape(parent, sphere, color, x, y, z, sx, sy, sz);
}
// Cross sections along a curved spine give locks, limbs, trunks and roots tapered silhouettes.
export function sweep(points, radii, sides = 10, depth = 1) {
  const path = new T.CatmullRomCurve3(points.map((p) => vec(...p)));
  const steps = (points.length - 1) * 4;
  const frames = path.computeFrenetFrames(steps, false);
  const positions = [],
    indices = [],
    uv = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      p = path.getPointAt(t);
    const k = t * (radii.length - 1),
      j = Math.min(Math.floor(k), radii.length - 2);
    const radius = T.MathUtils.lerp(radii[j], radii[j + 1], k - j);
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      const v = p
        .clone()
        .addScaledVector(frames.normals[i], radius * Math.cos(a))
        .addScaledVector(frames.binormals[i], radius * depth * Math.sin(a));
      positions.push(v.x, v.y, v.z);
      uv.push(s / sides, t * 1.7);
    }
  }
  for (let i = 0; i < steps; i++)
    for (let s = 0; s < sides; s++) {
      const a = i * sides + s,
        b = i * sides + ((s + 1) % sides);
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
export function stroke(parent, color, pts, radii, sides, depth) {
  return shape(parent, sweep(pts, radii, sides, depth), color);
}
export function bake(root, cast = true, cellSize = 0) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert(),
    batches = new Map();
  const tint = new T.Color();
  root.traverse((child) => {
    if (!child.isMesh) return;
    const geo = child.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, child.matrixWorld));
    const surface = child.userData.surface || 'clay';
    if (surface === 'clay') geo.deleteAttribute('uv');
    const count = geo.attributes.position.count;
    const colors = new Float32Array(count * 3);
    tint.set(child.userData.tint);
    if (surface === 'bark') tint.lerp(new T.Color('#e6dfc7'), 0.85);
    if (surface === 'leaf') tint.lerp(new T.Color('#c1d8be'), 0.63);
    for (let i = 0; i < count; i++) tint.toArray(colors, i * 3);
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    if (!geo.index) geo.setIndex(Array.from({ length: count }, (_, i) => i));
    let key = surface;
    if (cellSize) {
      geo.computeBoundingBox();
      const { min, max } = geo.boundingBox;
      key +=
        '/' +
        Math.floor((min.x + max.x) / (2 * cellSize)) +
        '/' +
        Math.floor((min.z + max.z) / (2 * cellSize));
    }
    if (!batches.has(key)) batches.set(key, { surface, pieces: [] });
    batches.get(key).pieces.push(geo);
  });
  root.clear();
  for (const { surface, pieces } of batches.values()) {
    const mesh = new T.Mesh(mergeGeometries(pieces), materials[surface] || clay);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    root.add(mesh);
    pieces.forEach((geo) => geo.dispose());
  }
}
