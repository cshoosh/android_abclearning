import type { DrawingPoint } from '../../hooks/useDrawing';

/** Flatten the absolute M/L/Q/C/Z commands used by our authored closed outlines. */
export function outlinePolygon(path: string): DrawingPoint[] {
  const tokens = path.match(/[MLQCZ]|-?\d*\.?\d+/g) ?? [];
  const polygon: DrawingPoint[] = [];
  let index = 0;
  let current = { x: 0, y: 0 };
  const point = () => ({ x: Number(tokens[index++]), y: Number(tokens[index++]) });
  while (index < tokens.length) {
    const command = tokens[index++];
    if (command === 'Z') break;
    if (command === 'M' || command === 'L') {
      current = point();
      polygon.push(current);
    } else if (command === 'Q' || command === 'C') {
      const start = current;
      const first = point();
      const second = command === 'C' ? point() : undefined;
      const end = point();
      for (let step = 1; step <= 32; step++) {
        const t = step / 32;
        const u = 1 - t;
        polygon.push(second ? {
          x: u ** 3 * start.x + 3 * u ** 2 * t * first.x + 3 * u * t ** 2 * second.x + t ** 3 * end.x,
          y: u ** 3 * start.y + 3 * u ** 2 * t * first.y + 3 * u * t ** 2 * second.y + t ** 3 * end.y,
        } : {
          x: u ** 2 * start.x + 2 * u * t * first.x + t ** 2 * end.x,
          y: u ** 2 * start.y + 2 * u * t * first.y + t ** 2 * end.y,
        });
      }
      current = end;
    } else throw new Error('Unsupported drawing outline command');
  }
  return polygon;
}

export function containsPoint(polygon: readonly DrawingPoint[], point: DrawingPoint): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if ((a.y > point.y) !== (b.y > point.y) && point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
