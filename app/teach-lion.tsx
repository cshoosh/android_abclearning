import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { AnimalSoundPlayback } from '../components/AnimalSoundPlayback';
import { BigButton, Header, Screen } from '../components/ui';
import { useAppStore } from '../store/useAppStore';
import { speak } from '../services/audio';
import { storybook } from '../theme/tokens';
import { translateText } from '../localization';

const lessonPacks = [
  [
    { letter: 'B', wrong: 'Lion', answer: 'Bear', choices: ['Cat', 'Bear', 'Frog'] },
    { letter: 'F', wrong: 'Elephant', answer: 'Frog', choices: ['Rabbit', 'Frog', 'Panda'] },
    { letter: 'Z', wrong: 'Monkey', answer: 'Zebra', choices: ['Turtle', 'Zebra', 'Koala'] },
  ],
  [
    { letter: 'A', wrong: 'Turtle', answer: 'Alligator', choices: ['Cat', 'Zebra', 'Alligator'] },
    { letter: 'D', wrong: 'Panda', answer: 'Dog', choices: ['Dog', 'Bear', 'Whale'] },
    { letter: 'M', wrong: 'Rabbit', answer: 'Monkey', choices: ['Koala', 'Monkey', 'Frog'] },
  ],
  [
    { letter: 'C', wrong: 'Yak', answer: 'Cat', choices: ['Quail', 'Dog', 'Cat'] },
    { letter: 'G', wrong: 'Snake', answer: 'Giraffe', choices: ['Giraffe', 'Turtle', 'Panda'] },
    { letter: 'T', wrong: 'Lion', answer: 'Turtle', choices: ['Bear', 'Turtle', 'Cat'] },
  ],
] as const;

export default function TeachTheLion() {
  const { voice, language, reward, premium } = useAppStore();
  const [round, setRound] = useState(0);
  const [runNumber, setRunNumber] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [soundFriend, setSoundFriend] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const lessons = lessonPacks[premium ? runNumber % lessonPacks.length : 0];
  const question = lessons[round];

  const choose = (animal: string) => {
    if (answer) return;
    setAnswer(animal);
    const correct = animal === question.answer;
    if (correct) setSoundFriend(animal);
    speak(translateText(correct ? `You taught me! ${question.letter} is for ${question.answer}.` : `Good try! Find the animal whose name starts with ${question.letter}.`, language), voice, language);
  };

  const next = () => {
    setAnswer(null);
    setSoundFriend(null);
    if (round + 1 < lessons.length) setRound(round + 1);
    else {
      setFinished(true);
      reward('teach-lion');
      speak(translateText('You are a wonderful teacher! Lion learned three new letters.', language), voice, language);
    }
  };

  return (
    <Screen>
      <Header title="Teach the Lion!" />
      {finished ? (
        <View style={{ width: '100%', maxWidth: 620, flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, borderRadius: 34, backgroundColor: storybook.leaf, borderWidth: 3, borderColor: storybook.outline, gap: 15 }}>
          <AnimalIllustration name="Lion" emoji="🦁" size={148} />
          <View style={{ paddingHorizontal: 19, paddingVertical: 12, borderRadius: 24, backgroundColor: storybook.paper, borderWidth: 3, borderColor: storybook.outline }}><Text style={{ fontSize: 27, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>You taught Lion!</Text></View>
          <Text style={{ fontSize: 16, lineHeight: 23, fontWeight: '800', color: storybook.ink, textAlign: 'center' }}>Lion learned three letters because you helped. {premium ? 'A new lesson pack is ready!' : 'You can play these free lessons again.'}</Text>
          <BigButton label={premium ? 'Try another lesson pack' : 'Play free lessons again'} emoji="🧑‍🏫" color="#FFD34F" onPress={() => { setRound(0); setAnswer(null); if (premium) setRunNumber(value => value + 1); setFinished(false); }} />
          {!premium && <BigButton label="Unlock 6 more lessons" emoji="🔒" color={storybook.paper} onPress={() => router.push('/parent-gate?next=premium')} />}
        </View>
      ) : (
        <>
        {soundFriend && <AnimalSoundPlayback key={soundFriend} animalName={soundFriend} enabled />}
        <View style={{ width: '100%', maxWidth: 620, flex: 1, justifyContent: 'center', gap: 16 }}>
          <View style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 15, paddingVertical: 9, borderRadius: 999, backgroundColor: storybook.sun, borderWidth: 2, borderColor: storybook.outline }}>
            {lessons.map((_, index) => <View key={index} style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: index <= round ? storybook.ink : '#FFFFFF', borderWidth: 1, borderColor: storybook.outline }} />)}
            <Text style={{ fontSize: 12, fontWeight: '900', color: storybook.ink }}>CHAPTER {round + 1}</Text>
          </View>
          <View style={{ minHeight: 225, position: 'relative', alignItems: 'center', justifyContent: 'flex-end', padding: 15, paddingBottom: 18, borderRadius: 34, backgroundColor: storybook.sky, borderWidth: 3, borderColor: storybook.outline, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', width: 90, height: 90, borderRadius: 50, right: 24, top: 16, backgroundColor: storybook.sun, borderWidth: 3, borderColor: storybook.outline }} />
            <View style={{ position: 'absolute', width: 230, height: 90, borderRadius: 100, left: -25, bottom: -45, backgroundColor: storybook.leaf, borderWidth: 3, borderColor: storybook.outline }} />
            <View style={{ position: 'absolute', width: 250, height: 80, borderRadius: 100, right: -50, bottom: -49, backgroundColor: '#8ED39A', borderWidth: 3, borderColor: storybook.outline }} />
            <View style={{ position: 'absolute', zIndex: 2, top: 14, left: 13, maxWidth: '70%', paddingHorizontal: 14, paddingVertical: 11, borderRadius: 20, backgroundColor: storybook.paper, borderWidth: 3, borderColor: storybook.outline }}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>{question.letter} is for {question.wrong}?</Text>
            </View>
            <AnimalIllustration name="Lion" emoji="🦁" size={126} />
          </View>
          <Text style={{ fontSize: 17, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>Lion made a silly mistake! Tap the friend whose name starts with {question.letter}.</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 9 }}>
            {question.choices.map(choice => {
              const correct = choice === question.answer;
              const selected = answer === choice;
              const color = selected ? correct ? '#D9F5DF' : '#FFE6E3' : storybook.paper;
              return (
                <Pressable key={choice} accessibilityRole="button" accessibilityState={{ selected }} disabled={Boolean(answer)} onPress={() => choose(choice)} style={{ flex: 1, minHeight: 118, padding: 8, borderRadius: 25, borderWidth: 3, borderColor: selected ? correct ? storybook.success : storybook.berry : storybook.outline, backgroundColor: color, alignItems: 'center', justifyContent: 'center', gap: 5, shadowColor: storybook.outline, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 0, elevation: 3 }}>
                  <AnimalIllustration name={choice} emoji={choice === 'Bear' ? '🐻' : choice === 'Cat' ? '🐱' : choice === 'Frog' ? '🐸' : choice === 'Panda' ? '🐼' : choice === 'Rabbit' ? '🐰' : choice === 'Zebra' ? '🦓' : choice === 'Koala' ? '🐨' : '🐢'} size={54} />
                  <Text translate={language === 'ur' ? false : true} style={{ fontSize: 13, fontWeight: '900', color: storybook.ink, ...(language === 'ur' ? { writingDirection: 'ltr', textAlign: 'center' as const } : {}) }}>{choice}</Text>
                </Pressable>
              );
            })}
          </View>
          {answer && (
            <View style={{ alignItems: 'center', gap: 11 }}>
              <Text accessibilityRole="alert" style={{ fontSize: 18, fontWeight: '900', color: storybook.ink, textAlign: 'center' }}>
                {answer === question.answer ? `That's right! ${question.letter} is for ${question.answer}! 🎉` : `Good try! Look for the friend whose name starts with ${question.letter}.`}
              </Text>
              <BigButton label={answer === question.answer ? round + 1 === lessons.length ? 'Finish lesson' : 'Next lesson' : 'Try again'} emoji={answer === question.answer ? '➡️' : '🔎'} color={storybook.sun} onPress={answer === question.answer ? next : () => setAnswer(null)} />
            </View>
          )}
        </View>
        </>
      )}
    </Screen>
  );
}
