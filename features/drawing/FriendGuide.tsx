import React from 'react';
import Svg, { Rect, Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import type { DrawingStroke } from '../../hooks/useDrawing';
import { colors } from '../../theme/tokens';
import type { DrawingBackgroundId, DrawingFriend } from './friends';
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
export function FriendGuide({ friend, activeArea, strokes, background = 'paper' }: { friend: DrawingFriend; activeArea: number; strokes: DrawingStroke[]; background?: DrawingBackgroundId }) {
  const areas = guidedAreas[friend.name];
  return <Svg width="100%" height="100%" viewBox="0 0 320 300">
    <DrawingBackdrop background={background} />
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
      {friend.name === 'Rabbit' ? <Path d="M148 198 L172 198 L160 209 Z M160 209 L160 223 M141 225 Q160 238 179 225" />
        : friend.name === 'Cat' ? <Path d="M160 183 Q142 207 125 188 M160 183 Q178 207 195 188 M104 174 L62 162 M104 185 L60 190 M216 174 L258 162 M216 185 L260 190" />
        : friend.name === 'Giraffe' ? <Path d="M130 241 Q160 255 190 241 M132 223 L132 225 M188 223 L188 225" />
        : friend.name === 'Fish' ? <Path d="M269 155 Q258 166 249 159" />
        : friend.name === 'Lion' ? <Path d="M146 161 L174 161 L160 174 Z M160 174 Q139 196 126 179 M160 174 Q181 196 194 179" /> : null}
    </G>
  </Svg>;
}

export function DrawingBackdrop({ background }: { background: DrawingBackgroundId }) {
  return <>
    <Rect width={320} height={300} fill={background === 'paper' ? colors.white : '#DEF4FF'} />
    {background !== 'paper' && <G fill={colors.white}><Circle cx={45} cy={36} r={21} /><Circle cx={70} cy={35} r={28} /><Circle cx={280} cy={60} r={22} /></G>}
    {background === 'garden' && <><Path d="M0 246 Q85 210 160 250 Q245 210 320 242 L320 300 L0 300 Z" fill="#BDE4A0" /><G fill="#FFB6CC"><Circle cx={28} cy={270} r={7} /><Circle cx={285} cy={263} r={7} /></G></>}
  </>;
}
