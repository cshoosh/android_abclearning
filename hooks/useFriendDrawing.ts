import { useState } from 'react';
import { useDrawing, type DrawingPoint } from './useDrawing';
import { findGuidedArea, guidedAreas } from '../features/drawing/guidedAreas';
import type { DrawingFriend } from '../features/drawing/friends';

export function useFriendDrawing(friend: DrawingFriend | null) {
  const drawing = useDrawing(28);
  const [areaIndex, setAreaIndex] = useState(-1);
  function begin(point: DrawingPoint) {
    drawing.end();
    if (!friend) { drawing.begin(point); return; }
    const index = findGuidedArea(friend, point);
    if (index < 0) return;
    setAreaIndex(index);
    drawing.begin(point, guidedAreas[friend.name][index].id);
  }
  function clear() { drawing.clear(); setAreaIndex(-1); }
  return { ...drawing, begin, clear, areaIndex };
}
