import {
  bridgeX,
  bridgeZ,
  falls,
  nearestStream,
  pawSurface,
  riverWidth,
  riverX,
  sourceMix,
  trailX,
} from './terrain';

describe('Lion Grove sound placement', () => {
  test('the bridge deck takes priority over the stream and sandy banks', () => {
    for (const dx of [-2.4, 0, 2.4]) expect(pawSurface(bridgeX + dx, bridgeZ)).toBe('wood');
    expect(pawSurface(bridgeX + 2, bridgeZ + 1)).not.toBe('wood');
  });
  test('paw material follows the painted trail, banks and grass', () => {
    for (const z of [-7, 0, 6]) {
      expect(pawSurface(trailX(z), z)).toBe('sand');
      expect(pawSurface(riverX(z) + riverWidth(z) + 0.12, z)).toBe('sand');
      expect(pawSurface(4, z)).toBe('grass');
    }
  });
  test('water position tracks bends and stops at the waterfall', () => {
    expect(nearestStream(riverX(4), 4)).toEqual({ x: riverX(4), z: 4 });
    expect(nearestStream(falls.x, falls.z - 4).z).toBe(falls.z);
  });
  test('distance reduces gain and orbiting the camera reverses stereo placement', () => {
    expect(sourceMix(0, 0, 0, 10)).toEqual({ gain: 1, pan: 0 });
    expect(sourceMix(10, 0, 0, 10).gain).toBe(0);
    expect(sourceMix(3, 0, 0, 10).pan).toBeCloseTo(-sourceMix(3, 0, Math.PI, 10).pan);
  });
});
