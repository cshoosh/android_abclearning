import type { DrawingPoint } from '../../hooks/useDrawing';
import type { DrawingFriend } from './friends';
import { containsPoint, outlinePolygon } from './areaHitTest';

export type GuidedArea = { id: string; shape: { d: string }; baseColor?: string };
function eyeAreas(y: number): GuidedArea[] {
  return [132, 188].map((x, index) => ({
    id: `eye-${index}`, baseColor: '#19334D',
    shape: { d: `M${x - 6} ${y} C${x - 6} ${y - 8} ${x + 6} ${y - 8} ${x + 6} ${y} C${x + 6} ${y + 8} ${x - 6} ${y + 8} ${x - 6} ${y} Z` },
  }));
}
export const guidedAreas: Record<DrawingFriend['name'], readonly GuidedArea[]> = {
  Lion: [
    { id: 'mane', shape: { d: 'M160 25 L183 44 L213 36 L224 65 L251 74 L248 106 L272 127 L255 153 L267 183 L239 199 L233 230 L201 232 L180 257 L155 243 L126 259 L107 233 L75 228 L76 198 L49 181 L63 152 L48 126 L73 104 L70 73 L99 65 L112 36 L140 44 Z' } },
    { id: 'face', shape: { d: 'M111 95 Q85 76 83 104 Q83 123 98 130 C86 169 102 204 130 218 Q160 237 190 218 C218 204 234 169 222 130 Q237 123 237 104 Q235 76 209 95 Q160 71 111 95 Z' } },
    { id: 'inner-left-ear', shape: { d: 'M100 103 Q87 90 91 108 Q92 116 101 119 Z' } },
    { id: 'inner-right-ear', shape: { d: 'M220 103 Q233 90 229 108 Q228 116 219 119 Z' } },
    { id: 'muzzle', shape: { d: 'M160 151 C128 146 113 165 120 181 Q135 202 160 190 Q185 202 200 181 C207 165 192 146 160 151 Z' } },
    { id: 'nose', shape: { d: 'M146 161 L174 161 L160 174 Z' } },
    ...eyeAreas(139),
  ],
  Rabbit: [
    { id: 'left-ear', shape: { d: 'M106 148 C85 117 66 35 91 21 C117 7 146 81 149 137 Q129 151 106 148 Z' } },
    { id: 'right-ear', shape: { d: 'M171 137 C174 81 203 7 229 21 C254 35 235 117 214 148 Q191 151 171 137 Z' } },
    { id: 'face', shape: { d: 'M160 126 C110 113 91 145 90 165 C56 181 61 224 85 241 Q106 269 160 273 Q214 269 235 241 C259 224 264 181 230 165 C229 145 210 113 160 126 Z' } },
    { id: 'inner-left-ear', shape: { d: 'M111 130 C95 95 81 46 94 39 C107 33 132 91 133 127 Z' } },
    { id: 'inner-right-ear', shape: { d: 'M209 130 C225 95 239 46 226 39 C213 33 188 91 187 127 Z' } },
    { id: 'nose', shape: { d: 'M148 198 L172 198 L160 209 Z' } },
    ...eyeAreas(178),
  ],
  Elephant: [
    { id: 'left-ear', shape: { d: 'M126 91 C91 43 37 49 29 91 C16 119 29 149 35 172 C29 202 49 235 75 230 Q111 228 134 192 Z' } },
    { id: 'right-ear', shape: { d: 'M194 91 C229 43 283 49 291 91 C304 119 291 149 285 172 C291 202 271 235 245 230 Q209 228 186 192 Z' } },
    { id: 'face', shape: { d: 'M160 55 C94 55 88 130 110 181 Q120 204 140 206 L140 248 Q140 279 171 279 Q202 279 202 248 L183 248 L183 205 Q208 199 216 169 C236 105 214 55 160 55 Z' } },
    { id: 'trunk', shape: { d: 'M140 184 Q162 192 183 184 L183 248 L202 248 Q202 279 171 279 Q140 279 140 248 Z' } },
    ...eyeAreas(139),
  ],
};

const areaPolygons = Object.fromEntries(Object.entries(guidedAreas).map(([name, areas]) => [name, areas.map(area => outlinePolygon(area.shape.d))]));

/** The topmost visible closed area wins; a stroke stays in it until finger-up. */
export function findGuidedArea(friend: DrawingFriend, point: DrawingPoint): number {
  const polygons = areaPolygons[friend.name];
  for (let index = polygons.length - 1; index >= 0; index--) {
    if (containsPoint(polygons[index], { x: point.x * 320, y: point.y * 300 })) return index;
  }
  return -1;
}

/** Match SVG's centered aspect-fit transform, including letterboxing on rotation. */
export function guidedPoint(point: DrawingPoint, width: number, height: number): DrawingPoint {
  const scale = Math.max(0.001, Math.min(width / 320, height / 300));
  return {
    x: (point.x - (width - 320 * scale) / 2) / scale / 320,
    y: (point.y - (height - 300 * scale) / 2) / scale / 300,
  };
}
