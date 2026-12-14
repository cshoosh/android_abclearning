import { downloadPercentage } from './downloadProgress';

it.each([
  [25, 100, 25], [1, 3, 33], [150, 100, 100], [-5, 100, 0],
  [0, 0, null], [20, -1, null], [NaN, 100, null],
  [20, NaN, null], [Infinity, 100, null], [20, Infinity, null],
])('handles delivery byte counts %s / %s', (downloaded, total, expected) => {
  expect(downloadPercentage(downloaded, total)).toBe(expected);
});
