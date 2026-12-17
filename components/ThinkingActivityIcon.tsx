import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/tokens';

export function ThinkingActivityIcon({ id, size }: { id: 'counting' | 'memory'; size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 80 80" accessible={false}>
    {id === 'counting' ? <>
      <Rect x={8} y={7} width={64} height={66} rx={14} fill={colors.cream} stroke={colors.ink} strokeWidth={3} />
      {[23, 40, 57].map((y, row) => <Path key={y} d={`M17 ${y} H63`} stroke={colors.ink} strokeWidth={3} />)}
      {[{ y: 23, xs: [25], color: colors.coral }, { y: 40, xs: [25, 40], color: colors.blue }, { y: 57, xs: [25, 40, 55], color: colors.green }].map(row =>
        row.xs.map(x => <Circle key={`${x}-${row.y}`} cx={x} cy={row.y} r={6} fill={row.color} stroke={colors.ink} strokeWidth={1.5} />))}
    </> : <>
      <Rect x={6} y={15} width={39} height={54} rx={9} fill={colors.purple} stroke={colors.ink} strokeWidth={2.5} transform="rotate(-10 25 42)" />
      <Rect x={35} y={9} width={39} height={54} rx={9} fill={colors.cream} stroke={colors.ink} strokeWidth={2.5} transform="rotate(10 54 36)" />
      <Path d="M25 29 L29 37 L38 38 L31 44 L33 53 L25 48 L17 53 L19 44 L12 38 L21 37 Z" fill={colors.yellow} stroke={colors.ink} strokeWidth={1.5} />
      <Path d="M55 23 L59 31 L68 32 L61 38 L63 47 L55 42 L47 47 L49 38 L42 32 L51 31 Z" fill={colors.yellow} stroke={colors.ink} strokeWidth={1.5} />
    </>}
  </Svg>;
}
