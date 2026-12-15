import { ActivityModes } from '../features/activities/ActivityModes';
import { activityAnalytics } from '../services/analytics';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, ImageBackground, Pressable, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { BounceIn, FadeIn, FadeInDown, FadeInUp, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/AppText';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { AnimalSoundPlayback } from '../components/AnimalSoundPlayback';
import { BigButton } from '../components/ui';
import { VisualAsset } from '../components/visualAssets';
import { useAppStore } from '../store/useAppStore';
import { speak } from '../services/audio';
import { storybook } from '../theme/tokens';
import { translateText, type AppLanguage } from '../localization';

const teachLionMascot = require('../assets/teach-lion/lion-mascot.png');

type Lesson = { letter: string; answer: string };

const lessonPacks: readonly (readonly Lesson[])[] = [
  [
    { letter: 'B', answer: 'Bear' },
    { letter: 'F', answer: 'Frog' },
    { letter: 'Z', answer: 'Zebra' },
  ],
  [
    { letter: 'A', answer: 'Alligator' },
    { letter: 'D', answer: 'Dog' },
    { letter: 'M', answer: 'Monkey' },
  ],
  [
    { letter: 'C', answer: 'Cat' },
    { letter: 'G', answer: 'Giraffe' },
    { letter: 'T', answer: 'Turtle' },
  ],
];

const animalEmojis: Record<string, string> = {
  Alligator: '🐊', Bear: '🐻', Cat: '🐱', Dog: '🐶', Elephant: '🐘', Frog: '🐸', Giraffe: '🦒',
  Koala: '🐨', Lion: '🦁', Monkey: '🐵', Panda: '🐼', Rabbit: '🐰', Snake: '🐍', Turtle: '🐢',
  Whale: '🐳', Zebra: '🦓', Quail: '🐦',
};

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function createAnimalRound(question: Lesson, answerIndex: number) {
  const distractors = shuffled(Object.keys(animalEmojis).filter(name => name !== question.answer && name[0].toUpperCase() !== question.letter)).slice(0, 2);
  const choices = [...distractors];
  choices.splice(answerIndex, 0, question.answer);
  return { wrongAnimal: distractors[0], choices };
}

function createLetterChoices(question: Lesson, answerIndex: number) {
  const distractors = shuffled(alphabet.filter(letter => letter !== question.letter)).slice(0, 2);
  const choices = [...distractors];
  choices.splice(answerIndex, 0, question.letter);
  return choices;
}

function createLetterAnswerPositions(animalPositions: readonly number[]) {
  const offset = Math.random() < 0.5 ? 1 : 2;
  return animalPositions.map(position => (position + offset) % 3);
}

export default function TeachTheLion() {
  const { voice, language, reward, premium } = useAppStore();
  const screenIsActive = useRef(false);
  const { width, height } = useWindowDimensions();
  const compact = width < 390 || height < 740;
  const [round, setRound] = useState(0);
  const [runNumber, setRunNumber] = useState(0);
  const [lessonSequence, setLessonSequence] = useState(() => shuffled(lessonPacks[0]));
  const [animalAnswerPositions, setAnimalAnswerPositions] = useState(() => shuffled([0, 1, 2]));
  const [letterAnswerPositions, setLetterAnswerPositions] = useState(() => createLetterAnswerPositions(animalAnswerPositions));
  const [stage, setStage] = useState<'animal' | 'letter'>('animal');
  const [answer, setAnswer] = useState<string | null>(null);
  const [letterAnswer, setLetterAnswer] = useState<string | null>(null);
  const [animalRound, setAnimalRound] = useState(() => createAnimalRound(lessonSequence[0], animalAnswerPositions[0]));
  const [letterChoices, setLetterChoices] = useState(() => createLetterChoices(lessonSequence[0], letterAnswerPositions[0]));
  const [soundFriend, setSoundFriend] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const lessons = lessonSequence;
  const question = lessons[round];
  const sayPrompt = useCallback(() => speak(translateText(stage === 'animal' ? `${question.letter} is for ${animalRound.wrongAnimal}?` : 'What letter starts this animal?', language), voice, language), [stage, question.letter, animalRound.wrongAnimal, language, voice]);

  useEffect(() => {
    screenIsActive.current = true;
    return () => {
      screenIsActive.current = false;
    };
  }, []);

  const next = useCallback(() => {
    setStage('animal');
    setAnswer(null);
    setLetterAnswer(null);
    setSoundFriend(null);
    if (round + 1 < lessons.length) {
      const nextQuestion = lessons[round + 1];
      setAnimalRound(createAnimalRound(nextQuestion, animalAnswerPositions[round + 1]));
      setLetterChoices(createLetterChoices(nextQuestion, letterAnswerPositions[round + 1]));
      setRound(round + 1);
    } else {
      setFinished(true);
      reward('teach-lion');
      speak(translateText('You are a wonderful teacher! Lion learned three new letters.', language), voice, language);
    }
  }, [round, lessons, animalAnswerPositions, letterAnswerPositions, reward, language, voice]);

  const choose = (animal: string) => {
    if (stage !== 'animal' || answer) return;
    setAnswer(animal);
    const correct = animal === question.answer;
    if (!correct) activityAnalytics.action('retry');
    if (correct) {
      setSoundFriend(animal);
      setStage('letter');
    } else {
      const earliestRetry = Date.now() + 950;
      void speak(translateText(`Good try! Find the animal whose name starts with ${question.letter}.`, language), voice, language).then(() => {
        const delay = Math.max(0, earliestRetry - Date.now());
        setTimeout(() => {
          if (screenIsActive.current) setAnswer(null);
        }, delay);
      });
    }
  };

  const chooseLetter = (letter: string) => {
    if (stage !== 'letter' || letterAnswer) return;
    setLetterAnswer(letter);
    if (letter !== question.letter) activityAnalytics.action('retry');
    if (letter === question.letter) {
      const earliestAdvance = Date.now() + 1450;
      void speak(translateText(`You taught me! ${question.letter} is for ${question.answer}.`, language), voice, language).then(() => {
        const delay = Math.max(0, earliestAdvance - Date.now());
        setTimeout(() => {
          if (screenIsActive.current) next();
        }, delay);
      });
    } else {
      const earliestRetry = Date.now() + 900;
      void speak(translateText('Try again', language), voice, language).then(() => {
        const delay = Math.max(0, earliestRetry - Date.now());
        setTimeout(() => {
          if (screenIsActive.current) setLetterAnswer(null);
        }, delay);
      });
    }
  };

  useEffect(() => {
    if (finished) return;
    if ((stage === 'letter' && letterAnswer) || (stage === 'animal' && answer)) return;
    if ((stage === 'animal' && !answer) || (stage === 'letter' && !letterAnswer)) sayPrompt();
  }, [answer, finished, letterAnswer, stage, sayPrompt]);

  const replay = () => {
    const nextRunNumber = premium ? runNumber + 1 : runNumber;
    const nextPack = shuffled(lessonPacks[premium ? nextRunNumber % lessonPacks.length : 0]);
    const nextAnimalAnswerPositions = shuffled([0, 1, 2]);
    const nextLetterAnswerPositions = createLetterAnswerPositions(nextAnimalAnswerPositions);
    setRound(0);
    setStage('animal');
    setAnswer(null);
    setLetterAnswer(null);
    setSoundFriend(null);
    setLessonSequence(nextPack);
    setAnimalAnswerPositions(nextAnimalAnswerPositions);
    setLetterAnswerPositions(nextLetterAnswerPositions);
    setAnimalRound(createAnimalRound(nextPack[0], nextAnimalAnswerPositions[0]));
    setLetterChoices(createLetterChoices(nextPack[0], nextLetterAnswerPositions[0]));
    if (premium) setRunNumber(nextRunNumber);
    setFinished(false);
  };

  return (
    <ImageBackground source={require('../assets/teach-lion/jungle-clearing.png')} resizeMode="cover" style={{ flex: 1 }}>
      <StatusBar hidden />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        {finished ? (
          <Animated.View entering={FadeIn.duration(260)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12, gap: compact ? 10 : 16 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={translateText('Back', language)} onPress={() => router.back()} style={{ position: 'absolute', top: 12, left: 18, zIndex: 10, width: 46, height: 46, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF9E9', borderWidth: 2, borderColor: storybook.outline, boxShadow: '0 3px 0 rgba(35, 49, 73, 0.2)' }}>
              <Text style={{ fontSize: 24, fontWeight: '900', color: storybook.ink }}>×</Text>
            </Pressable>
            <ConfettiLeaves />
            <Animated.View entering={BounceIn.delay(120).duration(520)}><Image source={teachLionMascot} resizeMode="contain" style={{ width: compact ? 200 : 256, height: compact ? 200 : 256 }} accessibilityLabel={translateText('A friendly lion mascot', language)} /></Animated.View>
            <View style={{ paddingHorizontal: 21, paddingVertical: 12, borderRadius: 30, backgroundColor: '#FFF9E9', borderWidth: 3, borderColor: storybook.outline, transform: [{ rotate: '-2deg' }] }}>
              <Text style={{ fontSize: compact ? 28 : 34, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText('You taught Lion!', language)}</Text>
            </View>
            <Text style={{ maxWidth: 340, fontSize: 17, lineHeight: 24, fontWeight: '800', color: storybook.ink, textAlign: 'center' }}>{translateText(premium ? 'Lion learned three letters because you helped. A new lesson pack is ready!' : 'Lion learned three letters because you helped. You can play these free lessons again.', language)}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}><VisualAsset emoji="⭐" size={31} /><VisualAsset emoji="⭐" size={42} /><VisualAsset emoji="⭐" size={31} /></View>
            <BigButton label={translateText(premium ? 'Try another lesson pack' : 'Play free lessons again', language)} emoji="🧑‍🏫" color="#FFD34F" onPress={replay} />
            {!premium && <BigButton label={translateText('Unlock 6 more lessons', language)} emoji="🔒" color="#FFF9E9" onPress={() => { activityAnalytics.locked(); router.push('/parent-gate?next=premium'); }} />}
          </Animated.View>
        ) : (
          <View style={{ flex: 1, maxWidth: 700, width: '100%', alignSelf: 'center', paddingHorizontal: compact ? 15 : 22, paddingTop: 5, paddingBottom: 5, justifyContent: 'space-between' }}>
            <ActivityModes group="lion" route="/teach-lion" />
            {soundFriend && <AnimalSoundPlayback key={soundFriend} animalName={soundFriend} enabled />}

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={translateText('Back', language)} onPress={() => router.back()} style={{ width: 46, height: 46, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF9E9', borderWidth: 2, borderColor: storybook.outline, boxShadow: '0 3px 0 rgba(35, 49, 73, 0.2)' }}>
                <Text style={{ fontSize: 24, fontWeight: '900', color: storybook.ink }}>×</Text>
              </Pressable>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, backgroundColor: '#FFF9E9', borderWidth: 2, borderColor: storybook.outline }}>
              {lessons.map((_, index) => <View key={index} style={{ width: index === round ? 20 : 11, height: 11, borderRadius: 8, backgroundColor: index < round ? '#65B976' : index === round ? '#FFD34F' : '#E9E4D7', borderWidth: 1, borderColor: storybook.outline }} />)}
              <View style={{ width: 1, height: 18, backgroundColor: '#B5AF9F', marginHorizontal: 2 }} />
              <Text style={{ fontSize: 15 }}>{stage === 'animal' ? '🐾' : '🔤'}</Text>
                <Text style={{ fontSize: 12, fontWeight: '900', color: storybook.ink, marginLeft: 2 }}>{round + 1}/{lessons.length}</Text>
              </View>
              <View style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}><VisualAsset emoji="⭐" size={31} /></View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: compact ? 1 : 4 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={translateText(stage === 'animal' ? `Hear the letter ${question.letter}` : 'Hear the animal clue', language)} onPress={sayPrompt} style={{ width: compact ? 69 : 82, height: compact ? 69 : 82, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: '#FFD34F', borderWidth: 3, borderColor: storybook.outline, transform: [{ rotate: '-5deg' }], boxShadow: '0 4px 0 rgba(35, 49, 73, 0.2)' }}>
                <Text style={{ fontSize: compact ? 43 : 52, lineHeight: compact ? 48 : 57, fontWeight: '900', color: storybook.ink }}>{stage === 'animal' ? question.letter : '?'}</Text>
                <View style={{ position: 'absolute', right: -6, bottom: -5, width: 25, height: 25, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF9E9', borderWidth: 1.5, borderColor: storybook.outline }}><VisualAsset emoji="🔊" size={15} /></View>
              </Pressable>
              <Animated.View key={question.letter} entering={FadeInDown.duration(220)} style={{ maxWidth: '70%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 25, borderBottomLeftRadius: 8, backgroundColor: '#FFF9E9', borderWidth: 2.5, borderColor: storybook.outline, transform: [{ rotate: '1deg' }], boxShadow: '0 4px 0 rgba(35, 49, 73, 0.16)' }}>
                <Text style={{ fontSize: compact ? 17 : 20, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(stage === 'animal' ? `${question.letter} is for ${animalRound.wrongAnimal}?` : 'What letter starts this animal?', language)}</Text>
              </Animated.View>
            </View>

            <View style={{ flex: 1, minHeight: compact ? 175 : 210, alignItems: 'center', justifyContent: 'center', marginVertical: compact ? -2 : 0 }}>
              <Animated.View key={`lion-${question.letter}-${stage}-${answer}`} entering={stage === 'letter' ? BounceIn.duration(350) : FadeIn.duration(180)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <AnimatedLion size={stage === 'letter' ? compact ? 135 : 160 : compact ? 190 : 230} />
                {stage === 'letter' && answer && <Animated.View entering={BounceIn.delay(80).duration(320)} style={{ alignItems: 'center', paddingHorizontal: 10, paddingVertical: 9, borderRadius: 24, backgroundColor: '#FFF9E9', borderWidth: 2.5, borderColor: storybook.outline, transform: [{ rotate: '3deg' }] }}>
                  <AnimalIllustration name={answer} emoji={animalEmojis[answer] ?? '🐾'} size={compact ? 75 : 94} />
                  <Text style={{ fontSize: compact ? 12 : 14, fontWeight: '900', color: storybook.ink }}>{translateText(answer, language)}</Text>
                </Animated.View>}
              </Animated.View>
              {((stage === 'animal' && answer) || (stage === 'letter' && letterAnswer)) && <Animated.View key={`${stage}-${answer}-${letterAnswer}`} entering={(stage === 'letter' ? letterAnswer === question.letter : answer === question.answer) ? BounceIn.duration(280) : FadeIn.duration(160)} style={{ position: 'absolute', top: 4, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 30, backgroundColor: ((stage === 'letter' && letterAnswer === question.letter) || (stage === 'animal' && answer === question.answer)) ? '#D6F4DC' : '#FFF1C7', borderWidth: 2, borderColor: storybook.outline, zIndex: 3 }}>
                <VisualAsset emoji={((stage === 'letter' && letterAnswer === question.letter) || (stage === 'animal' && answer === question.answer)) ? '✨' : '💭'} size={19} />
                <Text style={{ fontSize: 14, fontWeight: '900', color: storybook.ink }}>{translateText(((stage === 'letter' && letterAnswer === question.letter) || (stage === 'animal' && answer === question.answer)) ? 'You found it! Great job!' : 'Try again', language)}</Text>
              </Animated.View>}
            </View>

            <View style={{ gap: compact ? 5 : 8, paddingBottom: 3 }}>
              <View style={{ alignSelf: 'center', paddingHorizontal: 15, paddingVertical: 7, borderRadius: 25, backgroundColor: '#FFF9E9', borderWidth: 2, borderColor: storybook.outline }}>
                <Text style={{ fontSize: compact ? 13 : 15, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(stage === 'animal' ? 'Tap the right friend!' : 'Tap its first letter!', language)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: compact ? 8 : 13 }}>
                {stage === 'animal' ? animalRound.choices.map((choice, index) => <AnimalChoice key={`${question.letter}-${choice}`} animal={choice} index={index} selected={answer === choice} correct={choice === question.answer} disabled={Boolean(answer)} language={language} compact={compact} onChoose={() => choose(choice)} />) : letterChoices.map((letter, index) => <LetterChoice key={`${question.letter}-${letter}`} letter={letter} index={index} selected={letterAnswer === letter} correct={letter === question.letter} disabled={Boolean(letterAnswer)} onChoose={() => chooseLetter(letter)} />)}
              </View>
            </View>
          </View>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

function AnimatedLion({ size }: { size: number }) {
  const bob = useSharedValue(0);
  useEffect(() => {
    bob.value = withRepeat(withSequence(withTiming(-5, { duration: 700 }), withTiming(0, { duration: 700 })), -1, true);
    return () => cancelAnimation(bob);
  }, [bob]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  return <Animated.Image source={teachLionMascot} resizeMode="contain" style={[motion, { width: size * 1.15, height: size * 1.15 }]} accessible={false} />;
}

function AnimalChoice({ animal, index, selected, correct, disabled, language, compact, onChoose }: {
  animal: string; index: number; selected: boolean; correct: boolean; disabled: boolean; language: AppLanguage; compact: boolean; onChoose: () => void;
}) {
  const background = selected ? correct ? '#C9F0D1' : '#FFF1C7' : '#FFF9E9';
  const borderColor = selected && correct ? '#2D8A52' : storybook.outline;
  const size = compact ? 69 : 84;

  return (
    <Animated.View entering={FadeInUp.delay(index * 55).duration(220)} style={{ flex: 1, maxWidth: 150 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={translateText(animal, language)} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onChoose} style={({ pressed }) => ({ minHeight: compact ? 116 : 139, paddingTop: compact ? 7 : 10, paddingBottom: 7, paddingHorizontal: 3, borderRadius: 28, borderWidth: 2.5, borderColor, backgroundColor: background, alignItems: 'center', justifyContent: 'center', gap: compact ? 0 : 2, transform: [{ scale: pressed ? 0.94 : selected && correct ? 1.06 : 1 }, { rotate: `${index === 1 ? 0 : index === 0 ? -2 : 2}deg` }], boxShadow: '0 5px 0 rgba(35, 49, 73, 0.2)' })}>
        <AnimalIllustration name={animal} emoji={animalEmojis[animal] ?? '🐾'} size={size} />
        <Text style={{ maxWidth: '100%', fontSize: compact ? 12 : 14, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{translateText(animal, language)}</Text>
      </Pressable>
    </Animated.View>
  );
}

function LetterChoice({ letter, index, selected, correct, disabled, onChoose }: { letter: string; index: number; selected: boolean; correct: boolean; disabled: boolean; onChoose: () => void }) {
  const background = selected ? correct ? '#C9F0D1' : '#FFF1C7' : '#FFF9E9';
  return <Animated.View entering={FadeInUp.delay(index * 55).duration(220)} style={{ flex: 1, maxWidth: 150 }}>
    <Pressable accessibilityRole="button" accessibilityLabel={letter} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onChoose} style={({ pressed }) => ({ minHeight: 124, borderRadius: 32, borderWidth: 3, borderColor: selected && correct ? '#2D8A52' : storybook.outline, backgroundColor: background, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.92 : selected && correct ? 1.08 : 1 }, { rotate: `${index === 1 ? 0 : index === 0 ? -2 : 2}deg` }], boxShadow: '0 5px 0 rgba(35, 49, 73, 0.2)' })}>
      <Text style={{ fontSize: 66, lineHeight: 74, fontWeight: '900', color: storybook.ink }}>{letter}</Text>
    </Pressable>
  </Animated.View>;
}

function ConfettiLeaves() {
  const leaves = ['🌿', '⭐', '🍃', '✨', '🌼', '🍃', '⭐', '🌿'];
  return <View pointerEvents="none" style={{ position: 'absolute', top: 15, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between' }}>{leaves.map((leaf, index) => <Animated.View key={`${leaf}-${index}`} entering={FadeInDown.delay(index * 45).duration(300)}><VisualAsset emoji={leaf} size={25 + index % 3 * 5} /></Animated.View>)}</View>;
}
