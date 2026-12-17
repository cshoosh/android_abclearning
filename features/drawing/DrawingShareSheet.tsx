import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { Text } from '../../components/AppText';
import { BigButton, BottomSheet } from '../../components/ui';
import { useDrawingExport } from '../../hooks/useDrawingExport';
import { useAppStore } from '../../store/useAppStore';
import { translateText } from '../../localization';
import { colors, radius, space } from '../../theme/tokens';
import { DrawingBackdrop, DrawingMarks, FriendGuide } from './FriendGuide';
import type { DrawingBackgroundId, DrawingFriend } from './friends';
import type { DrawingStroke } from '../../hooks/useDrawing';
import { drawingControlStyles as controlStyles } from './controlStyles';

type Props = { background?: DrawingBackgroundId; friend: DrawingFriend | null; letter?: string; strokes: DrawingStroke[]; sourceSize: { width: number; height: number }; onClose: () => void };

export function DrawingShareSheet({ background = 'paper', friend, letter, strokes, sourceSize, onClose }: Props) {
  const language = useAppStore(state => state.language);
  const sharing = useDrawingExport(language);
  return <BottomSheet visible title="Share Drawing" onClose={() => { if (!sharing.busy) onClose(); }}>
    <ScrollView contentContainerStyle={styles.content}>
      <View ref={sharing.previewRef} collapsable={false} style={styles.artwork}
        onLayout={event => sharing.setSize(event.nativeEvent.layout)}>
        <View style={styles.caption}>
          {letter && <Text translate={false} style={styles.letter}>{letter}</Text>}
          <Text style={styles.name}>{friend?.name ?? 'Free Drawing'}</Text>
        </View>
        <View style={[styles.picture, !friend && { aspectRatio: sourceSize.width / sourceSize.height }]}>
          {friend ? <FriendGuide friend={friend} activeArea={-1} strokes={strokes} background={background} />
            : <Svg width="100%" height="100%" viewBox={`0 0 ${sourceSize.width} ${sourceSize.height}`}><G scaleX={sourceSize.width / 320} scaleY={sourceSize.height / 300}><DrawingBackdrop background={background} /></G><DrawingMarks strokes={strokes} width={sourceSize.width} height={sourceSize.height} /></Svg>}
        </View>
        <Text style={styles.brand}>Made with ABC Friends</Text>
      </View>
      {!sharing.authorized ? <>
        <Text style={styles.prompt}>For a grown-up: press and hold the button for 3 seconds.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={translateText('Hold to share or save', language)}
          onPressIn={sharing.startHold} onPressOut={sharing.cancelHold}
          style={[styles.hold, controlStyles.fullButton, sharing.holding && styles.holding]}>
          <Text style={styles.holdLabel}>{sharing.holding ? 'Hold…' : 'Hold to share or save'}</Text>
        </Pressable>
      </> : <View style={controlStyles.column}>
        <BigButton small style={controlStyles.fullButton} disabled={sharing.busy} label="Share Drawing" emoji="📤" color={colors.green} onPress={() => void sharing.run('share')} />
        <BigButton small style={controlStyles.fullButton} disabled={sharing.busy} label="Save Drawing" emoji="💾" onPress={() => void sharing.run('save')} />
      </View>}
      {sharing.busy && <Text accessibilityLiveRegion="polite" style={styles.prompt}>Preparing your drawing…</Text>}
      {Boolean(sharing.message) && <Text accessibilityLiveRegion="polite" style={styles.prompt}>{sharing.message}</Text>}
    </ScrollView>
  </BottomSheet>;
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', gap: space.md, paddingBottom: space.sm },
  artwork: { width: 280, maxWidth: '100%', padding: space.sm, backgroundColor: colors.white },
  caption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  letter: { fontSize: 32, fontWeight: '900', color: colors.ink },
  name: { fontSize: 18, fontWeight: '800', color: colors.ink },
  picture: { width: '100%', aspectRatio: 320 / 300 },
  brand: { textAlign: 'center', fontSize: 12, color: colors.muted, paddingTop: space.xs },
  prompt: { textAlign: 'center', fontSize: 15, color: colors.ink, fontWeight: '700' },
  hold: { maxWidth: 360, padding: space.md, borderRadius: radius.lg, backgroundColor: colors.green },
  holding: { backgroundColor: colors.yellow },
  holdLabel: { textAlign: 'center', fontSize: 18, fontWeight: '900', color: colors.ink },
});
