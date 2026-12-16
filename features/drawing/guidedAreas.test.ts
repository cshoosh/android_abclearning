import { findGuidedArea, guidedAreas, guidedPoint } from './guidedAreas';
import { drawingFriends } from './friends';

test.each([[320, 300], [390, 260], [900, 300]])('touches align with aspect-fit guides at %s by %s', (width, height) => {
  const center = guidedPoint({ x: width / 2, y: height / 2 }, width, height);
  expect(center.x).toBeCloseTo(0.5);
  expect(center.y).toBeCloseTo(0.5);
  const scale = Math.min(width / 320, height / 300);
  const offset = { x: (width - 320 * scale) / 2, y: (height - 300 * scale) / 2 };
  expect(guidedPoint(offset, width, height)).toEqual({ x: 0, y: 0 });
  const bottomRight = guidedPoint({ x: offset.x + 320 * scale, y: offset.y + 300 * scale }, width, height);
  expect(bottomRight.x).toBeCloseTo(1);
  expect(bottomRight.y).toBeCloseTo(1);
});

test('touches outside the guide are not clamped onto its edge', () => {
  expect(guidedPoint({ x: 0, y: 0 }, 900, 300).x).toBeLessThan(0);
});

test('friends include independently colorable details and unique area IDs', () => {
  for (const areas of Object.values(guidedAreas)) {
    expect(areas.length).toBeGreaterThanOrEqual(6);
    expect(new Set(areas.map(area => area.id)).size).toBe(areas.length);
  }
});

test.each([
  [0, 160, 40, 'mane'], [0, 160, 110, 'face'], [0, 160, 165, 'nose'],
  [0, 132, 139, 'eye-0'], [0, 160, 180, 'muzzle'],
  [1, 94, 28, 'left-ear'], [1, 226, 28, 'right-ear'],
  [1, 160, 245, 'face'], [1, 160, 202, 'nose'],
  [2, 65, 150, 'left-ear'], [2, 255, 150, 'right-ear'],
  [2, 160, 110, 'face'], [2, 160, 245, 'trunk'],
] as const)('touch selects the visible %s friend area at %s,%s', (friendIndex, x, y, expected) => {
  const friend = drawingFriends[friendIndex];
  const index = findGuidedArea(friend, { x: x / 320, y: y / 300 });
  expect(guidedAreas[friend.name][index]?.id).toBe(expected);
});

test.each(drawingFriends)('touching outside $name does not choose an area', friend => {
  expect(findGuidedArea(friend, { x: 0, y: 0 })).toBe(-1);
});
