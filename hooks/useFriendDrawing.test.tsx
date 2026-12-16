import React from 'react';
import { useFriendDrawing } from './useFriendDrawing';
import { drawingFriends } from '../features/drawing/friends';

const renderer = require('react-test-renderer');
let drawing: ReturnType<typeof useFriendDrawing>;
function Harness() { drawing = useFriendDrawing(drawingFriends[0]); return null; }

test('any area can be colored in any order, revisited with another color, and undone without losing other colors', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  await renderer.act(async () => { drawing.setColor('#D93645'); });
  await renderer.act(async () => { drawing.begin({ x: 160 / 320, y: 165 / 300 }); drawing.move({ x: 2, y: 2 }); drawing.end(); });
  await renderer.act(async () => { drawing.setColor('#25854A'); });
  await renderer.act(async () => { drawing.begin({ x: 0.5, y: 40 / 300 }); drawing.end(); });
  await renderer.act(async () => { drawing.setColor('#8454C4'); });
  await renderer.act(async () => { drawing.begin({ x: 0.5, y: 165 / 300 }); drawing.end(); });
  expect(drawing.strokes.map(({ regionId, color }) => ({ regionId, color }))).toEqual([
    { regionId: 'nose', color: '#D93645' },
    { regionId: 'mane', color: '#25854A' },
    { regionId: 'nose', color: '#8454C4' },
  ]);
  expect(drawing.strokes[0].points).toHaveLength(2);
  await renderer.act(async () => { drawing.undo(); drawing.begin({ x: 0, y: 0 }); drawing.move({ x: 0.5, y: 0.5 }); });
  expect(drawing.strokes).toHaveLength(2);
  expect(drawing.strokes[0].color).toBe('#D93645');
  await renderer.act(async () => { drawing.clear(); });
  expect(drawing.strokes).toEqual([]);
  expect(drawing.areaIndex).toBe(-1);
  await renderer.act(async () => { tree.unmount(); });
});
