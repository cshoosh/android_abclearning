export const walkBounds = { x: 18, z: 16.5 };
export const riverX = (z: number) => -5.4 + 1.12 * Math.sin(z * 0.26);
export const riverWidth = (z: number) => 1.33 + 0.24 * Math.cos(z * 0.5);
const trailX = (z: number) => 1.3 * Math.sin(z * 0.36) + 0.48 * Math.sin(z * 0.72);
export { trailX };
export const bridgeZ = -2.9;
export const bridgeX = riverX(bridgeZ);
const fallsZ = 2.35 - walkBounds.z;
export const falls = { x: riverX(fallsZ), z: fallsZ };
export const onBridge = (x: number, z: number) =>
  Math.abs(z - bridgeZ) < 0.74 && Math.abs(x - bridgeX) < 2.55;

function smooth(value: number, lo: number, hi: number) {
  const t = Math.min(1, Math.max(0, (value - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}

// The material weight drives both the ground shader and the sound under a paw.
export function sandWeight(x: number, z: number) {
  const noise = 0.13 * Math.sin(x * 3.7 + z * 2.1) + 0.14 * Math.sin(z * 3.1 - x);
  const edge = Math.hypot(x / walkBounds.x, z / walkBounds.z);
  const path = (1 - smooth(Math.abs(x - trailX(z)) + noise, 1.25, 2.4)) * (1 - smooth(edge, 0.88, 1));
  const bank = 1 - smooth(Math.abs(x - riverX(z)) - riverWidth(z), 0, 0.72);
  return Math.max(path, bank * 0.84);
}

export function pawSurface(x: number, z: number) {
  if (onBridge(x, z)) return 'wood';
  return sandWeight(x, z) >= 0.5 ? 'sand' : 'grass';
}

export function sourceMix(dx: number, dz: number, cameraYaw: number, radius: number) {
  const distance = Math.hypot(dx, dz);
  const gain = 1 - smooth(distance, 0.65, radius);
  const pan = (dx * Math.cos(cameraYaw) - dz * Math.sin(cameraYaw)) / Math.max(2, distance);
  return { gain, pan: pan * 0.82 };
}

export function nearestStream(x: number, z: number) {
  let bestZ = Math.max(falls.z, z),
    best = Infinity;
  for (let offset = -3; offset <= 3; offset += 0.5) {
    const sampleZ = Math.max(falls.z, z + offset);
    const distance = (riverX(sampleZ) - x) ** 2 + (sampleZ - z) ** 2;
    if (distance < best) {
      best = distance;
      bestZ = sampleZ;
    }
  }
  return { x: riverX(bestZ), z: bestZ };
}
