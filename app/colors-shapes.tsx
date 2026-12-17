import { FREE_COLOR_COUNT, FREE_SHAPE_COUNT } from '../domain/contentAccess';
import { ActivityModes } from '../features/activities/ActivityModes';
import { activityAnalytics } from '../services/analytics';
import { Text } from '../components/AppText';
import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Header, Pill, Screen } from '../components/ui';
import { ColorIcon, ShapeIcon } from '../components/ShapeIcon';
import { colorsAndShapes } from '../data/content';
import { gridColumns } from '../domain/access';
import { speak } from '../services/audio';
import { useAppStore } from '../store/useAppStore';
import { translateColorShapeName, translateText } from '../localization';
import { getColorShapeFact } from '../data/colorShapeFacts';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { VisualAsset } from '../components/visualAssets';

export default function ColorsShapes() {
  const [mode, setMode] = useState<'Colors' | 'Shapes'>('Colors');
  const [selected, setSelected] = useState('');
  const state = useAppStore();
  const { width } = useWindowDimensions();
  const columns = gridColumns(width);
  const values = mode === 'Colors' ? colorsAndShapes.slice(0, 7) : colorsAndShapes.slice(7);
  const introPrompt = mode === 'Colors' ? 'Tap a color to find out something fun!' : 'Tap a shape to find out something fun!';
  const selectedValue = colorsAndShapes.find(value => value.name === selected);
  const selectedFact = selected ? getColorShapeFact(selected, state.language) : '';

  React.useEffect(() => {
    if (!state.hydrated) return;
    speak(introPrompt, state.voice, state.language);
  }, [introPrompt, state.hydrated, state.voice, state.language]);

  return (
    <Screen>
      <Header title="Colors & Shapes" />
      <ActivityModes group="colors" route="/colors-shapes" />
      <View style={{ flexDirection: 'row', gap: 9 }}>
        <Pill label="Colors" active={mode === 'Colors'} onPress={() => { setMode('Colors'); setSelected(''); }} />
        <Pill label="Shapes" active={mode === 'Shapes'} onPress={() => { setMode('Shapes'); setSelected(''); }} />
      </View>
      <Text style={{ fontSize: 17, fontWeight: '800', color: '#5A7483', textAlign: 'center' }}>
        {introPrompt}
      </Text>
      <View style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 11 }}>
        {values.map((value, index) => {
          const locked = !state.premium && index >= (mode === 'Colors' ? FREE_COLOR_COUNT : FREE_SHAPE_COUNT);
          return (
            <Pressable
              key={value.name}
              accessibilityRole="button"
              accessibilityLabel={locked ? translateText('More to explore, locked', state.language) : translateColorShapeName(value.name, state.language)}
              accessibilityState={{ selected: selected === value.name, disabled: locked }}
              onPress={() => {
                if (locked) {
                  activityAnalytics.locked();
                  router.push('/parent-gate');
                  return;
                }
                activityAnalytics.interact('colors_shapes');
                setSelected(value.name);
                const fact = getColorShapeFact(value.name, state.language);
                const spokenName = translateColorShapeName(value.name, state.language);
                const spokenFact = `${translateText('Did you know?', state.language)} ${fact}`;
                speak(`${spokenName}. ${spokenFact}`, state.voice, state.language);
              }}
              style={{
                width: `${100 / columns - 2}%`,
                minHeight: width > 600 ? 182 : 153,
                borderRadius: 27,
                backgroundColor: value.color,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: selected === value.name ? 4 : 0,
                borderColor: '#fff',
              }}
            >
              {locked ? <VisualAsset emoji="🔒" size={width > 600 ? 68 : 57} /> : mode === 'Shapes' ? (
                <ShapeIcon name={value.name} size={width > 600 ? 108 : 92} />
              ) : <ColorIcon name={value.name} size={width > 600 ? 82 : 70} />}
              <Text translate={false} style={{ fontWeight: '900', fontSize: width > 600 ? 21 : 18, color: '#19334D' }}>
                {locked ? translateText('More to explore', state.language) : translateColorShapeName(value.name, state.language)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {selectedValue && selectedFact && (
        <Animated.View key={selected} entering={FadeInUp.duration(240)} style={{ width: '100%', maxWidth: 680, padding: 16, borderRadius: 26, backgroundColor: '#FFF5D8', borderWidth: 2, borderColor: '#F1D98E', flexDirection: 'row', alignItems: 'center', gap: 15 }}>
          <View style={{ width: width > 600 ? 94 : 76, height: width > 600 ? 94 : 76, borderRadius: width > 600 ? 30 : 25, backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: selectedValue.color, alignItems: 'center', justifyContent: 'center' }}>
            {mode === 'Shapes'
              ? <ShapeIcon name={selectedValue.name} size={width > 600 ? 65 : 50} />
              : <ColorIcon name={selectedValue.name} size={width > 600 ? 56 : 48} />}
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><VisualAsset emoji="💡" size={20} /><Text style={{ fontSize: 12, fontWeight: '900', color: '#9B7130', letterSpacing: 0.5 }}>Did you know?</Text></View>
            <Text style={{ fontSize: 19, fontWeight: '900', color: '#284C65' }}>{selectedValue.name}</Text>
            <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '700', color: '#526C7B' }}>{selectedFact}</Text>
          </View>
          <VisualAsset emoji="✨" size={24} />
        </Animated.View>
      )}
    </Screen>
  );
}
