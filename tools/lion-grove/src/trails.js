// Each habitat has a through route and two branches that rejoin it.
// Coordinates are in world units, so curves, trail edges and encounters agree.
import { CatmullRomCurve3, Vector3 } from 'three';

const routes = {
  whale: {
    spine: [
      [-3, 14.5],
      [-1, 7],
      [1, 2],
      [-2, -3],
      [1, -8],
      [4, -14.2],
    ],
    west: [
      [1, 2],
      [-5, 4],
      [-11, 5],
      [-14, 0],
      [-11, -6],
      [-6, -8],
      [1, -8],
    ],
    east: [
      [-1, 7],
      [6, 9],
      [13, 5],
      [14, -1],
      [10, -6],
      [4, -7],
      [1, -8],
    ],
  },
  yak: {
    spine: [
      [1, 14.6],
      [-1, 7],
      [0, 2],
      [2, -3],
      [-1, -8],
      [-4, -14.2],
    ],
    west: [
      [0, 2],
      [-4, 2],
      [-9, 5],
      [-13, 1],
      [-11, -4],
      [-6, -7],
      [-1, -8],
    ],
    east: [
      [-1, 7],
      [5, 9],
      [11, 6],
      [13, 1],
      [10, -4],
      [5, -6],
      [-1, -8],
    ],
  },
  alligator: {
    spine: [
      [-2, 14.5],
      [1, 7],
      [0, 2],
      [-2, -3],
      [1, -7],
      [2, -14.5],
    ],
    west: [
      [0, 2],
      [-4, 4],
      [-9, 5],
      [-12, 1],
      [-10, -4],
      [-6, -7],
      [1, -7],
    ],
    east: [
      [1, 7],
      [6, 9],
      [11, 5],
      [12, 0],
      [9, -5],
      [5, -7],
      [1, -7],
    ],
  },
};

export function habitatTrails(id) {
  const curves = Object.values(routes[id]).map(
    (points) => new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z))),
  );
  // Paint the terrain at build time. Half-unit spacing keeps the curves smooth
  // on the terrain mesh and supplies evenly spaced planting positions.
  const segments = [];
  for (const curve of curves) {
    const points = curve.getSpacedPoints(Math.ceil(curve.getLength() * 2));
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        dx = b.x - a.x,
        dz = b.z - a.z;
      segments.push({ x: a.x, z: a.z, dx, dz, length2: dx * dx + dz * dz });
    }
  }
  function distance(x, z) {
    let closest = Infinity;
    for (const s of segments) {
      const px = x - s.x,
        pz = z - s.z;
      const t = Math.max(0, Math.min(1, (px * s.dx + pz * s.dz) / s.length2));
      closest = Math.min(closest, (px - t * s.dx) ** 2 + (pz - t * s.dz) ** 2);
    }
    return Math.sqrt(closest);
  }
  return { curves, distance };
}
