import React, { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { BigButton, Header, Screen } from '../components/ui';
import { getLearningLetters, getSpokenLearningWord, getSpokenLetterName } from '../data/learningLetters';
import { dailyAdventureSteps, getDailyAdventureLetter, getLocalDayKey } from '../domain/dailyAdventure';
import { speak } from '../services/audio';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme/tokens';
import { VisualAsset } from '../components/visualAssets';

export default function DailyAdventure() {
  const state = useAppStore();
  const dayKey = getLocalDayKey();
  const letters = getLearningLetters(state.language);
  const letter = getDailyAdventureLetter(letters, dayKey, state.premium);
  const isToday = state.dailyAdventureDate === dayKey;
  const completedSteps = isToday ? state.dailyAdventureSteps : [];
  const stepDone = (step: string) => completedSteps.includes(step);
  const completeCount = dailyAdventureSteps.filter(stepDone).length;
  const complete = completeCount === dailyAdventureSteps.length;

  useEffect(() => {
    if (!isToday) useAppStore.getState().patch({ dailyAdventureDate: dayKey, dailyAdventureSteps: [] });
  }, [dayKey, isToday]);

  const hearLetter = () => {
    speak(`${getSpokenLetterName(letter, state.language)}. ${getSpokenLearningWord(letter.word, state.language)}.`, state.voice, state.language);
    state.completeAdventureStep(dayKey, 'listen');
  };

  const finishTogether = () => {
    const key = state.language === 'ur' ? `ur:${letter.upper}` : letter.upper;
    if (state.completeAdventureStep(dayKey, 'together')) state.reward('daily-adventure', key);
  };

  return <Screen>
    <Header title="Today's 5-minute adventure" />
    <View style={{ width: '100%', padding: 20, borderRadius: 28, backgroundColor: '#FFF1C7', alignItems: 'center', gap: 7 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <VisualAsset emoji="⭐" size={24} />
        <Text style={{ fontSize: 14, color: '#607989', fontWeight: '800' }}>Today's letter</Text>
      </View>
      <Text translate={false} style={{ fontSize: 76, lineHeight: 90, fontWeight: '900', color: '#F08A4B' }}>{letter.upper}</Text>
      <Text translate={false} style={{ fontSize: 22, fontWeight: '900', color: colors.ink }}>{letter.word}</Text>
      <Text style={{ fontSize: 14, color: '#607989', fontWeight: '700', textAlign: 'center' }}>A little learning journey for today.</Text>
    </View>

    <AdventureCard number="1" title="Meet the letter" done={stepDone('listen')}>
      <Text style={{ color: '#607989', fontSize: 14, fontWeight: '700' }}>Listen to the letter and word, then say them together.</Text>
      {!stepDone('listen') && <BigButton label="Listen & say" emoji="🔊" color={colors.green} onPress={hearLetter} />}
    </AdventureCard>

    <AdventureCard number="2" title="Trace the letter" done={stepDone('trace')}>
      <Text style={{ color: '#607989', fontSize: 14, fontWeight: '700' }}>Trace this letter with your finger. Take your time!</Text>
      {stepDone('trace')
        ? <StepComplete />
        : stepDone('listen')
          ? <BigButton label="Start tracing" emoji="✍️" color={colors.yellow} onPress={() => router.push({ pathname: '/tracing', params: { letter: letter.upper, adventureDay: dayKey } })} />
          : <Text style={{ color: '#82939D', fontSize: 13, fontWeight: '700' }}>Finish the step above first.</Text>}
    </AdventureCard>

    <AdventureCard number="3" title="Try it together" done={stepDone('together')}>
      <Text style={{ color: '#607989', fontSize: 14, fontWeight: '700' }}>Find something nearby that starts with this letter.</Text>
      {complete
        ? <StepComplete />
        : stepDone('trace')
          ? <BigButton label="We found it!" emoji="🔎" color={colors.green} onPress={finishTogether} />
          : <Text style={{ color: '#82939D', fontSize: 13, fontWeight: '700' }}>Finish the step above first.</Text>}
    </AdventureCard>

    {complete && <View style={{ width: '100%', padding: 19, borderRadius: 24, backgroundColor: '#E1F6E6', alignItems: 'center', gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <VisualAsset emoji="🎉" size={30} />
        <Text style={{ fontSize: 23, fontWeight: '900', color: colors.ink }}>Adventure complete!</Text>
      </View>
      <Text style={{ fontSize: 14, fontWeight: '700', color: '#42667A', textAlign: 'center' }}>You earned a star. Come back tomorrow for another little adventure.</Text>
    </View>}
    <Text style={{ width: '100%', color: '#687B89', fontSize: 12, textAlign: 'center' }}>This adventure works offline and progress stays on this device.</Text>
  </Screen>;
}

function AdventureCard({ number, title, done, children }: React.PropsWithChildren<{ number: string; title: string; done: boolean }>) {
  return <View style={{ width: '100%', padding: 17, borderRadius: 23, backgroundColor: '#fff', gap: 8, borderWidth: done ? 2 : 0, borderColor: '#79CE94' }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
      <Text translate={false} style={{ width: 31, height: 31, borderRadius: 16, overflow: 'hidden', textAlign: 'center', textAlignVertical: 'center', fontWeight: '900', color: colors.ink, backgroundColor: done ? '#C9F0D3' : '#E8F6FF' }}>{done ? '✓' : number}</Text>
      <Text style={{ fontSize: 18, fontWeight: '900', color: colors.ink }}>{title}</Text>
    </View>
    {children}
  </View>;
}

function StepComplete() {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
    <Text translate={false} style={{ color: '#398A55', fontWeight: '900' }}>✓</Text>
    <Text style={{ color: '#398A55', fontSize: 14, fontWeight: '900' }}>Step complete</Text>
  </View>;
}
