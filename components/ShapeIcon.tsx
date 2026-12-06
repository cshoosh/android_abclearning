import React from 'react';
import { Image } from 'react-native';

const shapeAssets: Record<string, number> = {
  Circle: require('../assets/shapes/red-circle.png'),
  Square: require('../assets/shapes/blue-square.png'),
  Triangle: require('../assets/shapes/yellow-triangle.png'),
  Star: require('../assets/shapes/star-shape.png'),
  Rectangle: require('../assets/shapes/green-rectangle.png'),
  Heart: require('../assets/shapes/heart.png'),
};
const colorAssets: Record<string, number> = {
  Red: require('../assets/shapes/red-sphere.png'),
  Blue: require('../assets/shapes/blue-sphere.png'),
  Yellow: require('../assets/shapes/yellow-sphere.png'),
  Green: require('../assets/shapes/green-sphere.png'),
  Orange: require('../assets/shapes/orange-sphere.png'),
  Purple: require('../assets/shapes/purple-sphere.png'),
  Pink: require('../assets/shapes/pink-sphere.png'),
};

export function ShapeIcon({ name, size }: { name: string; size: number }) {
  const source = shapeAssets[name];
  return source ? <Image source={source} resizeMode="contain" style={{ width: size, height: size }} /> : null;
}

export function ColorIcon({ name, size }: { name: string; size: number }) {
  const source = colorAssets[name];
  return source ? <Image source={source} resizeMode="contain" style={{ width: size, height: size }} /> : null;
}
