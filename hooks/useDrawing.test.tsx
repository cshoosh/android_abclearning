import React from 'react';
import { useDrawing } from './useDrawing';

const renderer = require('react-test-renderer');
let drawing: ReturnType<typeof useDrawing>;
function Harness() { drawing = useDrawing(); return null; }

test('drawing keeps strokes separate, retains their tools, and supports undo and clear', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  await renderer.act(async () => { drawing.begin({ x: 0.1, y: 0.2 }); drawing.move({ x: 0.3, y: 0.4 }); drawing.end(); });
  await renderer.act(async () => { drawing.move({ x: 0.9, y: 0.9 }); drawing.setColor('#D93645'); drawing.setBrushWidth(16); });
  await renderer.act(async () => { drawing.begin({ x: 0.8, y: 0.7 }, 'face'); drawing.move({ x: 0.9, y: 0.8 }); drawing.end(); });
  expect(drawing.strokes).toEqual([
    { color: '#19334D', width: 8, points: [{ x: 0.1, y: 0.2 }, { x: 0.3, y: 0.4 }] },
    { color: '#D93645', width: 16, regionId: 'face', points: [{ x: 0.8, y: 0.7 }, { x: 0.9, y: 0.8 }] },
  ]);
  await renderer.act(async () => { drawing.undo(); });
  expect(drawing.strokes).toHaveLength(1);
  await renderer.act(async () => { drawing.clear(); drawing.move({ x: 0.5, y: 0.5 }); drawing.undo(); });
  expect(drawing.strokes).toEqual([]);
  await renderer.act(async () => { tree.unmount(); });
});
