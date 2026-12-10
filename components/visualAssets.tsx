import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';
import React from 'react';
import { Image, View, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SoapAsset } from './SoapAsset';

const assetByEmoji: Record<string, ImageSourcePropType> = {
  // Animal friends
  '🐊': require('../assets/animals/alligator.png'), '🐻': require('../assets/animals/bear.png'), '🐱': require('../assets/animals/cat.png'),
  '🐶': require('../assets/animals/dog.png'), '🐘': require('../assets/animals/elephant.png'), '🐸': require('../assets/animals/frog.png'),
  '🦒': require('../assets/animals/giraffe.png'), '🦛': require('../assets/animals/hippo.png'), '🦎': require('../assets/animals/iguana.png'),
  '🐆': require('../assets/animals/jaguar.png'), '🐨': require('../assets/animals/koala.png'), '🦁': require('../assets/animals/lion.png'),
  '🐵': require('../assets/animals/monkey.png'), '🦉': require('../assets/animals/owl.png'), '🐼': require('../assets/animals/panda.png'),
  '🐧': require('../assets/animals/penguin.png'), '🐰': require('../assets/animals/rabbit.png'),
  '🐍': require('../assets/animals/snake.png'), '🐢': require('../assets/animals/turtle.png'), '🦄': require('../assets/animals/unicorn.png'),
  '🦅': require('../assets/animals/vulture.png'), '🐳': require('../assets/animals/whale.png'), '🐟': require('../assets/objects/food-fish.png'),
  '🐂': require('../assets/animals/yak.png'), '🦓': require('../assets/animals/zebra.png'),
  '🐴': require('../assets/animals/horse.png'), '🐒': require('../assets/animals/monkey.png'),
  '🐐': require('../assets/animals/goat.png'), '🐛': require('../assets/animals/caterpillar.png'),
  '🐾': require('../assets/animals/panda.png'), '🦋': require('../assets/animals/butterfly.png'), '🦐': require('../assets/animals/shrimp.png'),
  '🦜': require('../assets/animals/parrot.png'),
  '🦀': require('../assets/animals/crab.png'), '🐦': require('../assets/animals/sparrow.png'), '🐬': require('../assets/animals/dolphin.png'),
  // A–Z words and food
  '🍎': require('../assets/objects/apple.png'), '⚽': require('../assets/objects/beach-ball.png'), '🍪': require('../assets/objects/cookie.png'),
  '🥁': require('../assets/objects/toy-drum.png'), '🥚': require('../assets/objects/egg.png'), '🌼': require('../assets/objects/flower.png'),
  '🍇': require('../assets/objects/grapes.png'), '🏠': require('../assets/objects/house.png'), '🏡': require('../assets/objects/house.png'),
  '🍦': require('../assets/objects/ice-cream.png'), '🪼': require('../assets/objects/jellyfish.png'), '🪁': require('../assets/objects/kite.png'),
  '🍃': require('../assets/objects/leaf.png'), '🌿': require('../assets/objects/leaf.png'), '🌙': require('../assets/objects/moon.png'),
  '🪺': require('../assets/objects/nest.png'), '🍊': require('../assets/objects/orange.png'), '🍕': require('../assets/objects/pizza.png'),
  '👑': require('../assets/objects/crown.png'), '🌹': require('../assets/objects/rose.png'), '☀️': require('../assets/objects/sun.png'),
  '🚂': require('../assets/objects/train.png'), '☂️': require('../assets/objects/umbrella.png'), '🎻': require('../assets/objects/violin.png'),
  '💧': require('../assets/objects/water-drop.png'), '🎼': require('../assets/objects/xylophone.png'), '🪀': require('../assets/objects/yo-yo.png'),
  '🍌': require('../assets/objects/banana.png'), '🥕': require('../assets/objects/carrot.png'), '🎈': require('../assets/objects/balloon.png'),
  '📖': require('../assets/objects/storybook.png'), '🥭': require('../assets/objects/mango.png'), '🍅': require('../assets/objects/tomato.png'),
  '🍬': require('../assets/objects/halwa.png'), '🌳': require('../assets/activity-icons/jungle-tree.png'), '🌴': require('../assets/activity-icons/jungle-tree.png'),
  '🌲': require('../assets/activity-icons/savanna-tree.png'), '🌾': require('../assets/objects/seeds.png'), '🌊': require('../assets/activity-icons/ocean-wave.png'),
  '🪷': require('../assets/activity-icons/pond.png'), '⛰️': require('../assets/activity-icons/mountain.png'), '🚜': require('../assets/activity-icons/barn.png'),
  '🚗': require('../assets/objects/car.png'), '🛺': require('../assets/objects/auto-rickshaw.png'), '🏺': require('../assets/objects/clay-pot.png'),
  '🪘': require('../assets/objects/toy-drum.png'), '🎋': require('../assets/objects/bamboo.png'), '🫐': require('../assets/objects/blueberries.png'),
  '🦴': require('../assets/objects/bone.png'), '🥬': require('../assets/objects/leafy-greens.png'), '🥩': require('../assets/objects/steak.png'),
  '🪱': require('../assets/objects/worm.png'), '🐭': require('../assets/objects/mouse.png'), '🍋': require('../assets/objects/lemon.png'),
  '✈️': require('../assets/objects/airplane.png'), '📦': require('../assets/objects/cardboard-box.png'),
  '🧠': require('../assets/objects/brain.png'), '👓': require('../assets/objects/glasses.png'), '👃': require('../assets/objects/nose.png'),
  '🧥': require('../assets/objects/uniform.png'), '🏮': require('../assets/objects/lantern.png'), '🌨️': require('../assets/objects/hail-cloud.png'),
  '😠': require('../assets/objects/stubborn-face.png'), '🌈': require('../assets/objects/rainbow.png'), '⚪': require('../assets/objects/white-circle.png'),
  // Activity and interface icons
  '🔤': require('../assets/activity-icons/alphabet-block.png'), '✍️': require('../assets/activity-icons/pencil.png'),
  '🔎': require('../assets/activity-icons/magnifying-glass.png'), '🧩': require('../assets/activity-icons/puzzle-piece.png'),
  '🎨': require('../assets/activity-icons/palette.png'), '⭐': require('../assets/activity-icons/star-badge.png'), '🌟': require('../assets/activity-icons/star-badge.png'),
  '🏅': require('../assets/ui-icons/trophy.png'), '🏆': require('../assets/ui-icons/trophy.png'), '🃏': require('../assets/activity-icons/alphabet-block.png'),
  '🎉': require('../assets/activity-icons/party-popper.png'), '🎊': require('../assets/activity-icons/party-popper.png'), '🎁': require('../assets/ui-icons/gift.png'),
  '🎂': require('../assets/ui-icons/birthday-cake.png'), '🎓': require('../assets/activity-icons/alphabet-block.png'), '🎮': require('../assets/activity-icons/puzzle-piece.png'),
  '🎵': require('../assets/ui-icons/music.png'), '🎶': require('../assets/ui-icons/music.png'),
  '🧼': require('../assets/ui-icons/clean.png'),
  '🧹': require('../assets/ui-icons/clean.png'), '🫧': require('../assets/objects/water-drop.png'), '🗑️': require('../assets/ui-icons/trash.png'),
  '✉️': require('../assets/ui-icons/envelope.png'), '💌': require('../assets/ui-icons/envelope.png'),
  '💎': require('../assets/ui-icons/gem.png'), '💐': require('../assets/objects/flower.png'), '💖': require('../assets/ui-icons/heart.png'),
  '💗': require('../assets/shapes/pink-sphere.png'), '💛': require('../assets/ui-icons/heart.png'), '💡': require('../assets/ui-icons/lightbulb.png'),
  '📄': require('../assets/ui-icons/book.png'), '📅': require('../assets/ui-icons/calendar.png'), '📈': require('../assets/ui-icons/chart.png'),
  '📚': require('../assets/ui-icons/book.png'), '📶': require('../assets/ui-icons/voice.png'),
  '🔁': require('../assets/ui-icons/retry.png'), '🔇': require('../assets/ui-icons/sound-muted.png'), '🔊': require('../assets/ui-icons/sound.png'),
  '🔐': require('../assets/ui-icons/lock.png'), '🔒': require('../assets/ui-icons/lock.png'), '🔔': require('../assets/ui-icons/sound.png'),
  '🔴': require('../assets/shapes/red-sphere.png'), '🔵': require('../assets/shapes/blue-sphere.png'), '🟠': require('../assets/shapes/orange-sphere.png'),
  '🟡': require('../assets/shapes/yellow-sphere.png'), '🟢': require('../assets/shapes/green-sphere.png'), '🟣': require('../assets/shapes/purple-sphere.png'),
  '🟦': require('../assets/shapes/blue-square.png'), '🟪': require('../assets/shapes/green-rectangle.png'), '🔺': require('../assets/shapes/yellow-triangle.png'),
  '🟩': require('../assets/shapes/green-rectangle.png'),
  '🌐': require('../assets/ui-icons/globe.png'), '👨‍👩‍👧': require('../assets/ui-icons/family.png'), '👪': require('../assets/ui-icons/family.png'),
  '🗣️': require('../assets/ui-icons/voice.png'),
  '🛡️': require('../assets/ui-icons/shield.png'), '⚙️': require('../assets/ui-icons/settings.png'), '🧑‍🏫': require('../assets/animals/lion.png'),
  '🗓️': require('../assets/ui-icons/calendar.png'), '🪄': require('../assets/ui-icons/magic-wand.png'), '❔': require('../assets/activity-icons/alphabet-block.png'),
  '✨': require('../assets/ui-icons/magic-wand.png'), '❤️': require('../assets/ui-icons/heart.png'),
  '➡️': require('../assets/ui-icons/arrow-right.png'), '⬅️': require('../assets/ui-icons/arrow-left.png'), '▶️': require('../assets/ui-icons/music.png'),
  '▶': require('../assets/ui-icons/music.png'), '⏹️': require('../assets/ui-icons/timer.png'), '⏳': require('../assets/ui-icons/timer.png'),
  '↻': require('../assets/ui-icons/retry.png'), '✓': require('../assets/ui-icons/check.png'), '©': require('../assets/ui-icons/gem.png'),
  '☁️': require('../assets/ui-icons/cloud.png'), '✏️': require('../assets/activity-icons/pencil.png'),
};

const assetByName: Record<string, ImageSourcePropType> = {
  pomegranate: require('../assets/objects/pomegranate.png'), mango: require('../assets/objects/mango.png'),
  tomato: require('../assets/objects/tomato.png'), 'fruit-basket': require('../assets/objects/fruit-basket.png'),
  goat: require('../assets/animals/goat.png'), kite: require('../assets/objects/kite.png'), butterfly: require('../assets/animals/butterfly.png'),
  airplane: require('../assets/objects/airplane.png'), sparrow: require('../assets/animals/sparrow.png'), halwa: require('../assets/objects/halwa.png'),
  rabbit: require('../assets/animals/rabbit.png'), 'jungle-tree': require('../assets/activity-icons/jungle-tree.png'),
  'cardboard-box': require('../assets/objects/cardboard-box.png'), brain: require('../assets/objects/brain.png'),
  'auto-rickshaw': require('../assets/objects/auto-rickshaw.png'), car: require('../assets/objects/car.png'),
  'hail-cloud': require('../assets/objects/hail-cloud.png'), 'stubborn-face': require('../assets/objects/stubborn-face.png'),
  parrot: require('../assets/animals/parrot.png'), 'clay-pot': require('../assets/objects/clay-pot.png'),
  glasses: require('../assets/objects/glasses.png'), balloon: require('../assets/objects/balloon.png'),
  lantern: require('../assets/objects/lantern.png'), 'fountain-pen': require('../assets/objects/fountain-pen.png'),
  'storybook': require('../assets/objects/storybook.png'), rose: require('../assets/objects/rose.png'),
  lemon: require('../assets/objects/lemon.png'), fish: require('../assets/objects/food-fish.png'),
  nose: require('../assets/objects/nose.png'), uniform: require('../assets/objects/uniform.png'),
  elephant: require('../assets/animals/elephant.png'), ruby: require('../assets/objects/ruby.png'),
  horse: require('../assets/animals/horse.png'), apple: require('../assets/objects/apple.png'),
  lion: require('../assets/animals/lion.png'), zoo: require('../assets/objects/zoo.png'),
  clean: require('../assets/ui-icons/clean.png'), 'white-circle': require('../assets/objects/white-circle.png'),
};

const emojiTokens = Object.keys(assetByEmoji).sort((a, b) => b.length - a.length);

export function getVisualTokens(value: string): string[] {
  const tokens: string[] = [];
  let remaining = value.trim();
  while (remaining.length) {
    const token = emojiTokens.find(candidate => remaining.startsWith(candidate));
    if (token) {
      tokens.push(token);
      remaining = remaining.slice(token.length);
    } else {
      const [character = ''] = Array.from(remaining);
      remaining = remaining.slice(character.length || 1);
    }
  }
  return tokens;
}

export function getVisualSource(key: string): ImageSourcePropType | undefined {
  if (assetByName[key]) return assetByName[key];
  if (assetByEmoji[key]) return assetByEmoji[key];
  const token = emojiTokens.find(candidate => key.startsWith(candidate));
  return token ? assetByEmoji[token] : undefined;
}

export function renderVisualText(value: string, _fontSize: number): React.ReactNode[] {
  let clean = value;
  for (const token of emojiTokens) clean = clean.split(token).join('');
  return [clean];
}

export function VisualAsset({ emoji, size, assetId }: { emoji: string; size: number; assetId?: string }) {
  if (assetId === 'soap' || emoji === '🧼') return <SoapAsset size={size} />;
  if (emoji === '✕') return <CloseIcon size={size} />;
  if (emoji === '🔇') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={require('../assets/ui-icons/sound.png')} resizeMode="contain" style={{ width: size, height: size }} />
        <View style={{ position: 'absolute', width: size * 1.18, height: Math.max(2, size * 0.105), borderRadius: size, backgroundColor: '#E4484F', borderWidth: 1, borderColor: '#FFFFFF', transform: [{ rotate: '-45deg' }] }} />
      </View>
    );
  }
  const source = getVisualSource(assetId ?? emoji) ?? getVisualSource(emoji) ?? require('../assets/ui-icons/magic-wand.png');
  return <Image source={source} resizeMode="contain" style={{ width: size, height: size }} />;
}

function CloseIcon({ size }: { size: number }) {
  const language = useAppStore(state => state.language);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel={translateText('Close', language)}>
      <Path d="m6 6 12 12M18 6 6 18" fill="none" stroke="#244968" strokeWidth={2.8} strokeLinecap="round" />
    </Svg>
  );
}
