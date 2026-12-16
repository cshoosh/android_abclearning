import React from 'react';
import Svg, { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import type { DrawingStroke } from '../../hooks/useDrawing';
import { colors } from '../../theme/tokens';
import type { DrawingFriend } from './friends';
import { guidedAreas, type GuidedArea } from './guidedAreas';

function AreaShape({ area }: { area: GuidedArea }) {
  return <Path d={area.shape.d} />;
}

export function DrawingMarks({ strokes, width, height }: { strokes: DrawingStroke[]; width: number; height: number }) {
  return <>{strokes.map((stroke, index) => stroke.points.length === 1
    ? <Circle key={index} cx={stroke.points[0].x * width} cy={stroke.points[0].y * height} r={stroke.width / 2} fill={stroke.color} />
    : <Path key={index} d={stroke.points.map((point, i) => `${i ? 'L' : 'M'} ${point.x * width} ${point.y * height}`).join(' ')} fill="none" stroke={stroke.color} strokeWidth={stroke.width} strokeLinecap="round" strokeLinejoin="round" />)}</>;
}

/** Every stroke is clipped to the area selected when that stroke began. */
export function FriendGuide({ friend, activeArea, strokes }: { friend: DrawingFriend; activeArea: number; strokes: DrawingStroke[] }) {
  const areas = guidedAreas[friend.name];
  return <Svg width="100%" height="100%" viewBox="0 0 320 300">
    <Defs>{areas.map(area => <ClipPath key={area.id} id={`drawing-${area.id}`}><AreaShape area={area} /></ClipPath>)}</Defs>
    {areas.map((area, index) => <G key={area.id}>
      <G fill={activeArea === index ? '#FFF2C8' : area.baseColor ?? colors.white}><AreaShape area={area} /></G>
      <G clipPath={`url(#drawing-${area.id})`}>
        <DrawingMarks strokes={strokes.filter(stroke => stroke.regionId === area.id)} width={320} height={300} />
      </G>
      <G fill="none" stroke={activeArea === index ? colors.orange : '#B3BDC8'} strokeWidth={activeArea === index ? 5 : 3} strokeDasharray={activeArea === index ? '8 5' : undefined}>
        <AreaShape area={area} />
      </G>
    </G>)}
    <G fill="none" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      {friend.name !== 'Elephant' && <Path d={friend.name === 'Rabbit'
        ? 'M148 198 L172 198 L160 209 Z M160 209 L160 223 M141 225 Q160 238 179 225'
        : 'M146 161 L174 161 L160 174 Z M160 174 Q139 196 126 179 M160 174 Q181 196 194 179'} />}
    </G>
  </Svg>;
}
