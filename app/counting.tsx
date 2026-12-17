import { ContentPack } from '../features/activities/ContentPack';
import { ActivityModes } from '../features/activities/ActivityModes';
import { Text } from '../components/AppText';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated as NativeAnimated, Image, PanResponder, Pressable, View, useWindowDimensions } from 'react-native';
import { BigButton, Header, Screen } from '../components/ui';
import { createCountRounds, habitatByAnimal } from '../data/playActivities';
import { countFeedScenes } from '../data/countFeedScenes';
import { useAppStore } from '../store/useAppStore';
import { speak } from '../services/audio';
import { playUiSound } from '../services/uiSoundEvents';
import { translateText } from '../localization';
import Animated, { ZoomIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { VisualAsset } from '../components/visualAssets';

function Counting({ fullContent }: { fullContent: boolean }) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const state = useAppStore();
  const [rounds, setRounds] = useState(() => createCountRounds(undefined, fullContent));
  const [round, setRound] = useState(0);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [missed, setMissed] = useState(false);
  const animalTarget = useRef<View>(null);
  const position = useRef(new NativeAnimated.ValueXY()).current;
  const munchScale = useRef(new NativeAnimated.Value(1)).current;
  const roundVersion = useRef(0);
  const countRef = useRef(0);
  const addFoodRef = useRef<() => void>(() => {});
  const drag = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => position.setValue({ x: gesture.dx, y: gesture.dy }),
    onPanResponderRelease: (event, gesture) => {
      const version = roundVersion.current;
      const { pageX, pageY } = event.nativeEvent;
      position.setValue({ x: 0, y: 0 });
      if (Math.hypot(gesture.dx, gesture.dy) < 8) return;
      animalTarget.current?.measureInWindow((x, y, width, height) => {
        if (version !== roundVersion.current) return;
        if (pageX >= x && pageX <= x + width && pageY >= y && pageY <= y + height) {
          addFoodRef.current();
        } else {
          setMissed(true);
          playUiSound('feed-miss');
        }
      });
    },
    onPanResponderTerminate: () => position.setValue({ x: 0, y: 0 }),
  }), [position]);
  const activity = rounds[round];
  const habitat = habitatByAnimal[activity.friend] ?? 'grassland';

  useEffect(() => {
    if (!state.hydrated) return;
    const feedingQuestion = translateText(`Can you feed ${activity.friend}?`, state.language);
    const feedingTask = translateText(`Tap ${activity.target} ${activity.food}!`, state.language);
    speak(`${feedingQuestion} ${feedingTask}`, state.voice, state.language);
  }, [activity.food, activity.friend, activity.target, state.hydrated, state.language, state.voice]);

  function addFood() {
    if (countRef.current >= activity.target) return;
    const next = countRef.current + 1;
    countRef.current = next;
    playUiSound('feed');
    munchScale.stopAnimation();
    munchScale.setValue(1);
    NativeAnimated.sequence([
      NativeAnimated.timing(munchScale, { toValue: 1.1, duration: 110, useNativeDriver: true }),
      NativeAnimated.timing(munchScale, { toValue: 0.96, duration: 110, useNativeDriver: true }),
      NativeAnimated.spring(munchScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setMissed(false);
    setCount(next);
    if (next >= activity.target) {
      setDone(true);
      state.reward('count-and-feed', activity.friend);
      speak(`Hooray! ${activity.friend} is full!`, state.voice, state.language);
    } else {
      speak(String(next), state.voice, state.language);
    }
  }

  addFoodRef.current = addFood;

  function playAgain() {
    roundVersion.current += 1;
    countRef.current = 0;
    position.setValue({ x: 0, y: 0 });
    setMissed(false);
    if (round + 1 < rounds.length) {
      setRound(value => value + 1);
    } else {
      setRounds(createCountRounds(activity.friend, fullContent));
      setRound(0);
    }
    setCount(0);
    setDone(false);
  }

  return (
    <>
      <View style={{ width: '100%', flexDirection: landscape ? 'row' : 'column', alignItems: 'stretch', justifyContent: 'space-between', gap: 12 }}>
      <View ref={animalTarget} collapsable={false} style={{ width: landscape ? '37%' : '100%', borderRadius: 30, padding: landscape ? 13 : 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF0C8', gap: landscape ? 6 : 10 }}>
        <Image source={countFeedScenes[habitat]} accessible={false} style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: 30, opacity: 0.24 }} resizeMode="cover" />
        <Text style={{ fontSize: 18, fontWeight: '900', color: '#35556A' }}>{translateText(`Can you feed ${activity.friend}?`, state.language)}</Text>
        <NativeAnimated.View accessibilityLabel={translateText(`${activity.friend} is hungry`, state.language)} style={{ transform: [{ scale: munchScale }] }}><AnimalIllustration name={activity.friend} emoji={activity.friendEmoji} size={landscape ? 70 : 100} /></NativeAnimated.View>
        {count > 0 && <Animated.View key={count} entering={ZoomIn.duration(180)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Text style={{ fontSize: 18, fontWeight: '900', color: '#244968' }}>{translateText('Yum yum!', state.language)}</Text><VisualAsset emoji="⭐" size={21} /></Animated.View>}
        <Text style={{ fontSize: 22, fontWeight: '900', color: '#244968', textAlign: 'center' }}>{translateText(`Tap ${activity.target} ${activity.food}!`, state.language)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={translateText('Hear the counting prompt', state.language)} onPress={() => speak(`Give ${activity.friend} ${activity.target} ${activity.food}`, true, state.language)} style={{ padding: 12, backgroundColor: '#fff', borderRadius: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><VisualAsset emoji="🔊" size={23} /><Text style={{ fontSize: 18, fontWeight: '900', color: '#244968' }}>Hear it</Text></View>
        </Pressable>
      </View>
      <View style={{ width: landscape ? '61%' : '100%', zIndex: 2, gap: landscape ? 8 : 14, alignItems: 'center' }}>
      <View accessibilityLabel={translateText(`Plate: ${count} of ${activity.target}`, state.language)} style={{ width: '100%', minHeight: landscape ? 74 : 94, borderRadius: 28, backgroundColor: '#E1F3FF', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 10, padding: 12 }}>
        {Array.from({ length: activity.target }, (_, index) => index < count ? <Animated.View key={index} entering={ZoomIn.springify().damping(15)} layout={LinearTransition.duration(160)}><VisualAsset emoji={activity.foodEmoji} size={42} /></Animated.View> : <View key={index} style={{ opacity: 0.22 }}><VisualAsset emoji="⚪" size={42} /></View>)}
      </View>
      {!done && <View style={{ width: '100%', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: '#35556A', fontWeight: '800', textAlign: 'center' }}>{translateText('Drag food to your friend or tap to feed!', state.language)}</Text>
        <NativeAnimated.View
          {...drag.panHandlers}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{ width: 100, height: 100, borderRadius: 28, backgroundColor: '#8DD5A8', alignItems: 'center', justifyContent: 'center', transform: position.getTranslateTransform(), zIndex: 3 }}
        >
          <VisualAsset emoji={activity.foodEmoji} size={68} />
        </NativeAnimated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={translateText(`Feed ${activity.friend} ${activity.food}`, state.language)}
          onPress={addFood}
          style={({ pressed }) => ({ width: '100%', minHeight: 52, borderRadius: 22, backgroundColor: '#8DD5A8', alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] })}
        >
          <Text style={{ fontSize: 21, fontWeight: '900', color: '#19334D' }}>{translateText('Tap to feed!', state.language)}</Text>
        </Pressable>
        {missed && <Text accessibilityLiveRegion="polite" style={{ color: '#46667A', fontWeight: '700', textAlign: 'center' }}>{translateText('Try dropping the food on your friend.', state.language)}</Text>}
      </View>}
      </View>
      </View>
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Text style={{ fontSize: 20, fontWeight: '900', color: '#46667A' }}>{done ? translateText('Yum yum!', state.language) : translateText(`${count} of ${activity.target}`, state.language)}</Text>{done && <VisualAsset emoji="⭐" size={22} />}</View>
      {done && <Animated.View entering={FadeInDown.duration(220)}><BigButton label="Feed another friend" emoji="➡️" onPress={playAgain} /></Animated.View>}
      <Text style={{ color: '#607B89', textAlign: 'center', fontWeight: '700' }}>Grown-up tip: count real snacks together after the game.</Text>
    </>
  );
}

export default function ActivityRoute() {
  return <Screen><Header title="Numbers" /><ActivityModes group="numbers" route="/counting" /><ContentPack family="animals">{fullContent => <Counting fullContent={fullContent} />}</ContentPack></Screen>;
}
