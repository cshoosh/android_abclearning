import React, { useState } from 'react';
import { type GestureResponderEvent, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { useContentPack } from '../../hooks/useContentPack';
import { Text } from '../../components/AppText';
import { BigButton, Header, Pill, Screen } from '../../components/ui';
import { useFriendDrawing } from '../../hooks/useFriendDrawing';
import { translateText } from '../../localization';
import { useAppStore } from '../../store/useAppStore';
import { colors, radius, space } from '../../theme/tokens';
import { VisualAsset } from '../../components/visualAssets';
import { AnimalIllustration } from '../../components/AnimalIllustration';
import { speak } from '../../services/audio';
import { canDrawFriend, drawingBackgrounds, drawingFriends, getDrawingLetter, type DrawingBackgroundId, type DrawingFriend } from './friends';
import { DrawingBackdrop, DrawingMarks, FriendGuide } from './FriendGuide';
import { guidedPoint } from './guidedAreas';
import { DrawingShareSheet } from './DrawingShareSheet';
import { drawingControlStyles as controlStyles } from './controlStyles';

const palette = [
  { label: 'Blue', color: colors.ink },
  { label: 'Red', color: '#D93645' },
  { label: 'Orange', color: '#E87917' },
  { label: 'Green', color: '#25854A' },
  { label: 'Purple', color: '#8454C4' },
  { label: 'Pink', color: '#D34691' },
];
function DrawingCanvas() {
  const membership = useContentPack();
  const [background, setBackground] = useState<DrawingBackgroundId>('paper');
  const language = useAppStore(state => state.language);
  const voice = useAppStore(state => state.voice);
  const [friend, setFriend] = useState<DrawingFriend | null>(drawingFriends[0]);
  const letter = friend ? getDrawingLetter(friend, language) : null;
  const drawing = useFriendDrawing(friend);
  const [sharing, setSharing] = useState(false);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const paletteColumns = landscape || width < 370 ? 3 : 6;
  function selectFriend(next: DrawingFriend | null) {
    if (next && !canDrawFriend(next, membership.premium)) { membership.selectFull(); return; }
    if (next?.name === friend?.name) return;
    drawing.clear();
    setFriend(next);
  }
  function point(event: GestureResponderEvent) {
    if (friend) return guidedPoint({ x: event.nativeEvent.locationX, y: event.nativeEvent.locationY }, size.width, size.height);
    return {
      x: Math.max(0, Math.min(1, event.nativeEvent.locationX / size.width)),
      y: Math.max(0, Math.min(1, event.nativeEvent.locationY / size.height)),
    };
  }
  const controls = <ScrollView style={[styles.controls, landscape && styles.landscapeControls]} contentContainerStyle={styles.tools}>
    <View style={controlStyles.column}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.friendScroll} contentContainerStyle={styles.friendChoices}>
      {drawingFriends.map(item => <Pressable key={item.name} accessibilityRole="button"
        accessibilityLabel={translateText(item.name, language)}
        accessibilityHint={item.premium && !membership.premium ? translateText('Ask a grown-up to open more.', language) : undefined}
        accessibilityState={{ selected: friend?.name === item.name, disabled: item.premium && !membership.premium && membership.restoring }}
        disabled={item.premium && !membership.premium && membership.restoring}
        onPress={() => selectFriend(item)} style={[styles.friend, friend?.name === item.name && styles.activeFriend]}>
        <View style={styles.friendPortrait}><AnimalIllustration name={item.name} emoji={item.emoji} size={36} /></View>
        <Text style={styles.friendName}>{item.name}</Text>
        {item.premium && !membership.premium && <View pointerEvents="none" accessible={false} style={styles.friendLock}><VisualAsset emoji="🔒" size={18} /></View>}
      </Pressable>)}
    </ScrollView>
    <View style={styles.backgrounds}>{drawingBackgrounds.map(item => <Pill key={item.id} label={item.title} locked={item.premium && !membership.premium} active={background === item.id} onPress={() => { if (item.premium && !membership.premium) { membership.selectFull(); return; } setBackground(item.id); }} />)}</View>
    {friend && letter && <>
      <BigButton small style={controlStyles.fullButton} label="Hear letter and friend" emoji="🔊" color={colors.green}
        onPress={() => speak(`Draw ${friend.name} and learn ${letter.upper}!`, voice, language)} />
    </>}
    <View style={styles.palette}>
      {Array.from({ length: palette.length / paletteColumns }, (_, row) => <View key={row} style={styles.paletteRow}>
      {palette.slice(row * paletteColumns, (row + 1) * paletteColumns).map(item => <Pressable key={item.color} accessibilityRole="button"
        accessibilityLabel={translateText(item.label, language)}
        accessibilityState={{ selected: drawing.color === item.color }}
        onPress={() => drawing.setColor(item.color)}
        style={[styles.swatch, { backgroundColor: item.color }, drawing.color === item.color && styles.selected]}>
        {drawing.color === item.color && <Text style={styles.check}>✓</Text>}
      </Pressable>)}
      </View>)}
    </View>
    <View style={controlStyles.row}>
      <BigButton small style={controlStyles.halfButton} label="Undo" emoji="↶" color={colors.sky} onPress={drawing.undo} />
      <BigButton small style={controlStyles.halfButton} label="Clear" emoji="↻" onPress={drawing.clear} />
    </View>
    <Pill style={controlStyles.fullButton} label="Free Drawing" active={!friend} onPress={() => selectFriend(null)} />
    <BigButton small style={controlStyles.fullButton} disabled={drawing.strokes.length === 0} label="Share Drawing" emoji="📤" color={colors.green} onPress={() => { drawing.end(); setSharing(true); }} />
    </View>
  </ScrollView>;

  return <Screen scroll={false}>
    <Header title="Draw Friends" right={letter ? <Text translate={false} style={styles.learningLetter}>{letter.upper}</Text> : undefined} />
    <Text style={styles.prompt}>{friend ? 'Tap any part and color it!' : 'Choose a color and draw with your finger!'}</Text>
    <View style={[styles.workspace, landscape && styles.landscape]}>
      <View accessibilityLabel={translateText('Drawing canvas', language)}
        accessibilityHint={translateText(friend ? 'Choose a color, then draw on any part. Each stroke stays inside the part you touch first.' : 'Drag your finger to draw. Use Undo to remove the last stroke.', language)}
        onLayout={event => setSize({ width: Math.max(1, event.nativeEvent.layout.width), height: Math.max(1, event.nativeEvent.layout.height) })}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={event => drawing.begin(point(event))}
        onResponderMove={event => drawing.move(point(event))}
        onResponderRelease={drawing.end} onResponderTerminate={drawing.end}
        style={[styles.canvas, landscape && styles.landscapeCanvas]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {friend ? <FriendGuide friend={friend} activeArea={drawing.areaIndex} strokes={drawing.strokes} background={background} />
            : <Svg width="100%" height="100%"><G scaleX={size.width / 320} scaleY={size.height / 300}><DrawingBackdrop background={background} /></G><DrawingMarks strokes={drawing.strokes} width={size.width} height={size.height} /></Svg>}
        </View>
      </View>
      {controls}
    </View>
    {sharing && <DrawingShareSheet background={background} friend={friend} letter={letter?.upper} strokes={drawing.strokes} sourceSize={size} onClose={() => setSharing(false)} />}
  </Screen>;
}

const styles = StyleSheet.create({
  prompt: { fontSize: 16, fontWeight: '800', textAlign: 'center', color: colors.muted },
  workspace: { flex: 1, width: '100%', gap: space.sm, minHeight: 0 },
  landscape: { flexDirection: 'row' },
  canvas: { flex: 1, minHeight: 260, backgroundColor: colors.white, borderColor: colors.line, borderWidth: 3, borderRadius: radius.lg, overflow: 'hidden' },
  landscapeCanvas: { minHeight: 140 },
  learningLetter: { color: colors.ink, fontSize: 48, fontWeight: '900', textAlign: 'center' },
  backgrounds: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  friendScroll: { width: '100%', flexGrow: 0 },
  friendChoices: { flexDirection: 'row', alignItems: 'stretch', gap: space.sm },
  friend: { width: 92, minHeight: 78, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line, borderRadius: radius.md, padding: space.xs },
  friendLock: { position: 'absolute', top: 4, right: 4, width: 26, height: 26, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.yellow },
  friendPortrait: { height: 48, alignItems: 'center', justifyContent: 'center' },
  activeFriend: { borderColor: colors.ink, backgroundColor: colors.cream },
  friendName: { fontSize: 12, color: colors.ink, fontWeight: '800', textAlign: 'center' },
  controls: { width: '100%', flexGrow: 0, flexShrink: 1 },
  landscapeControls: { width: 310, maxWidth: '42%' },
  tools: { alignItems: 'center', gap: space.sm, padding: space.xs },
  palette: { width: '100%', gap: space.sm },
  paletteRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', gap: space.xs },
  swatch: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.white },
  selected: { borderColor: colors.yellow },
  check: { color: colors.white, fontSize: 24, fontWeight: '900' },
});

export default function DrawingActivity() {
  const premium = useAppStore(state => state.premium);
  const language = useAppStore(state => state.language);
  return <DrawingCanvas key={`${premium}-${language}`} />;
}
