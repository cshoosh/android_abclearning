import React from 'react';
import { useDrawingExport } from './useDrawingExport';
import { captureDrawing, releaseDrawing, saveDrawing, shareDrawing } from '../services/drawingExport';

jest.mock('../services/drawingExport', () => ({ captureDrawing: jest.fn().mockResolvedValue('file:///drawing.png'), releaseDrawing: jest.fn(), saveDrawing: jest.fn().mockResolvedValue(undefined), shareDrawing: jest.fn().mockResolvedValue(undefined) }));
const renderer = require('react-test-renderer');
let state: ReturnType<typeof useDrawingExport>;
function Harness() { state = useDrawingExport('ur'); return null; }

beforeEach(() => { jest.useFakeTimers(); jest.clearAllMocks(); (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true; });
afterEach(() => { jest.useRealTimers(); });

test('sharing stays blocked until a continuous grown-up hold and releases the exported file on close', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  await renderer.act(async () => { state.setSize({ width: 280, height: 350 }); await state.run('share'); });
  expect(captureDrawing).not.toHaveBeenCalled();
  await renderer.act(async () => { state.startHold(); });
  await renderer.act(async () => { jest.advanceTimersByTime(2000); state.cancelHold(); jest.advanceTimersByTime(3000); });
  expect(state.authorized).toBe(false);
  await renderer.act(async () => { state.startHold(); jest.advanceTimersByTime(3000); });
  expect(state.authorized).toBe(true);
  await renderer.act(async () => { await state.run('share'); });
  expect(shareDrawing).toHaveBeenCalledWith('file:///drawing.png', 'ur');
  await renderer.act(async () => { await state.run('save'); });
  expect(captureDrawing).toHaveBeenCalledTimes(1);
  expect(saveDrawing).toHaveBeenCalledWith('file:///drawing.png');
  expect(state.message).toBe('Drawing saved!');
  await renderer.act(async () => { tree.unmount(); });
  expect(releaseDrawing).toHaveBeenCalledWith('file:///drawing.png');
});

test('closing an unfinished hold cancels it and cannot capture later', async () => {
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<Harness />); });
  await renderer.act(async () => { state.startHold(); tree.unmount(); jest.advanceTimersByTime(4000); });
  expect(captureDrawing).not.toHaveBeenCalled();
});
