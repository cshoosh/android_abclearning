import { useRef, useState } from 'react';

export type DrawingPoint = { x: number; y: number };
export type DrawingStroke = { color: string; width: number; points: DrawingPoint[]; regionId?: string };

/** Normalized points keep artwork on the board after a layout change. */
export function useDrawing(initialBrushWidth = 8) {
  const [strokes, setStrokes] = useState<DrawingStroke[]>([]);
  const [color, setColor] = useState('#19334D');
  const [brushWidth, setBrushWidth] = useState(initialBrushWidth);
  const active = useRef(false);

  function begin(point: DrawingPoint, regionId?: string) {
    active.current = true;
    setStrokes(previous => [...previous, { color, width: brushWidth, points: [point], ...(regionId ? { regionId } : {}) }]);
  }
  function move(point: DrawingPoint) {
    if (!active.current) return;
    setStrokes(previous => {
      const last = previous[previous.length - 1];
      if (!last) return previous;
      return [...previous.slice(0, -1), { ...last, points: [...last.points, point] }];
    });
  }
  function end() { active.current = false; }
  function undo() { end(); setStrokes(previous => previous.slice(0, -1)); }
  function clear() { end(); setStrokes([]); }

  return { strokes, color, setColor, brushWidth, setBrushWidth, begin, move, end, undo, clear };
}
