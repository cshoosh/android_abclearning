import React from 'react';
import { ClipPath, G, Path } from 'react-native-svg';
import { DrawingMarks, FriendGuide } from './FriendGuide';
import { drawingFriends } from './friends';
import { guidedAreas } from './guidedAreas';
import type { DrawingStroke } from '../../hooks/useDrawing';

const renderer = require('react-test-renderer');

test.each(drawingFriends)('$name clips every stroke to its original region, including oversized dots and boundary crossings', async friend => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const areas = guidedAreas[friend.name];
  const strokes: DrawingStroke[] = areas.flatMap(area => [
    { regionId: area.id, color: '#D93645', width: 28, points: [{ x: -1, y: 0.5 }, { x: 2, y: 0.5 }] },
    { regionId: area.id, color: '#19334D', width: 28, points: [{ x: 0, y: 0 }] },
  ]);
  let tree: ReturnType<typeof renderer.create>;
  await renderer.act(async () => { tree = renderer.create(<FriendGuide friend={friend} activeArea={areas.length - 1} strokes={strokes} />); });
  expect(tree.root.findAllByType(ClipPath).map((node: { props: { id: string } }) => node.props.id)).toEqual(areas.map(area => `drawing-${area.id}`));
  areas.forEach(area => {
    const mask = tree.root.findAllByType(ClipPath).find((node: { props: { id: string } }) => node.props.id === `drawing-${area.id}`);
    expect(mask.findByType(Path).props.d).toBe(area.shape.d);
    expect(area.shape.d.trim().endsWith('Z')).toBe(true);
  });
  const groups = tree.root.findAllByType(G).filter((node: { props: { clipPath?: string } }) => node.props.clipPath);
  expect(groups).toHaveLength(areas.length);
  groups.forEach((group: { props: { clipPath: string }; findByType: (type: typeof DrawingMarks) => { props: { strokes: DrawingStroke[] } } }, index: number) => {
    expect(group.props.clipPath).toBe(`url(#drawing-${areas[index].id})`);
    expect(group.findByType(DrawingMarks).props.strokes).toEqual(strokes.filter(stroke => stroke.regionId === areas[index].id));
  });
  await renderer.act(async () => { tree.unmount(); });
});
