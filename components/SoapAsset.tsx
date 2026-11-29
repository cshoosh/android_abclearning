import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export function SoapAsset({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="soapBody" x1="0%" y1="0%" x2="80%" y2="100%">
          <Stop offset="0" stopColor="#EAFBFF" />
          <Stop offset="0.28" stopColor="#A9E8F6" />
          <Stop offset="0.72" stopColor="#63C5E3" />
          <Stop offset="1" stopColor="#3C9FC5" />
        </LinearGradient>
        <LinearGradient id="soapShine" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.08" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="49" cy="82" rx="32" ry="5" fill="#579DB2" opacity="0.16" />
      <Rect x="11" y="24" width="70" height="56" rx="23" fill="url(#soapBody)" stroke="#50B1D1" strokeWidth="2" />
      <Path d="M23 37c8-9 30-12 45-5" fill="none" stroke="url(#soapShine)" strokeWidth="6" strokeLinecap="round" />
      <Path d="M19 58c3 10 10 15 20 17" fill="none" stroke="#E7FBFF" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
      <Circle cx="78" cy="28" r="11" fill="#DDF8FF" stroke="#72D2EA" strokeWidth="1.5" />
      <Circle cx="77" cy="26" r="6.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2" />
      <Ellipse cx="73.5" cy="23.5" rx="2.4" ry="1.4" fill="#FFFFFF" opacity="0.9" />
    </Svg>
  );
}
