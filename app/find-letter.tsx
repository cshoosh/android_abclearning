import { Text } from '../components/AppText';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Header, Screen, BigButton, WrongAnswerMessage } from '../components/ui';
import { getLearningLetters, getSpokenLetterName } from '../data/learningLetters';
import { useAppStore } from '../store/useAppStore';
import { translateText } from '../localization';
import { speak } from '../services/audio';
import { colors } from '../theme/tokens';
import Animated, { BounceIn, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { useWrongAnswerFeedback } from '../hooks/useWrongAnswerFeedback';
import { playUiSound } from '../services/uiSoundEvents';
import { createFindLetterRound } from '../domain/findLetter';
import { VisualAsset } from '../components/visualAssets';

export default function FindLetter() {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const [round, setRound] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const state = useAppStore();
  const { message, showWrongAnswer } = useWrongAnswerFeedback(state.voice, state.language);
  const alphabet = getLearningLetters(state.language);
  const available = useMemo(() => state.premium ? alphabet : alphabet.slice(0, 6), [alphabet, state.premium]);
  const [findRound, setFindRound] = useState(() => createFindLetterRound(available));
  const roundIsValid = available.some(letter => letter.upper === findRound.target.upper)
    && findRound.options.every(option => available.some(letter => letter.upper === option.upper));
  const target = roundIsValid ? findRound.target : available[0];
  const prompt = state.language === 'ur' ? `حرف ${getSpokenLetterName(target, state.language)} تلاش کریں` : translateText(`Can you find the letter ${target.upper}?`, state.language);
  const options = roundIsValid ? findRound.options : available.slice(0, Math.min(4, available.length));

  useEffect(() => {
    if (!roundIsValid) setFindRound(createFindLetterRound(available));
  }, [available, roundIsValid]);

  useEffect(() => {
    if (!state.hydrated) return;
    speak(prompt, state.voice, state.language);
  }, [prompt, state.hydrated, state.voice, state.language]);

  return <Screen><Header title="Find the Letter" right={<Text style={{ fontSize: 15, fontWeight: '900' }}>{round + 1}/{alphabet.length}</Text>} />
    <View style={{ width: '100%', flexDirection: landscape ? 'row' : 'column', justifyContent: 'space-between', alignItems: 'stretch', gap: 14 }}>
    <View style={{ width: landscape ? '31%' : '100%', padding: landscape ? 14 : 24, alignItems: 'center', justifyContent: 'center', borderRadius: 30, backgroundColor: '#DDF4FF', gap: 9 }}>
      <Text style={{ fontSize: 18, fontWeight: '800', color: '#496D81' }}>{translateText('Can you find...', state.language)}</Text><Text style={{ fontSize: landscape ? 62 : 78, fontWeight: '900', color: '#224B69' }}>{target.upper}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={prompt} onPress={() => speak(prompt, true, state.language)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><VisualAsset emoji="🔊" size={28} /><Text style={{ fontSize: 18 }}>{translateText('Listen again', state.language)}</Text></Pressable>
    </View>
    <View style={{ width: landscape ? '67%' : '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 14, marginTop: landscape ? 0 : 14 }}>
      {options.map((option, index) => <Animated.View key={`${option.upper}-${index}`} entering={FadeInUp.delay(index * 45).duration(220)} layout={LinearTransition.duration(180)} style={{ width: '43%' }}><Pressable accessibilityRole="button" accessibilityLabel={state.language === 'ur' ? `حرف ${option.upper}` : translateText(`Letter ${option.upper}`, state.language)} onPress={() => {
        if (celebrating) return;
        playUiSound('pop');
        const isCorrect = option.upper === target.upper;
        const spokenLetter = getSpokenLetterName(option, state.language);
        const feedback = state.language === 'ur'
          ? isCorrect ? `${spokenLetter}! شاباش! آپ نے صحیح حرف تلاش کیا!` : `${spokenLetter} درست نہیں۔ دوبارہ کوشش کریں!`
          : state.language === 'ko'
            ? isCorrect ? `${spokenLetter}! 찾았어요! 정말 잘했어요!` : `${spokenLetter}. 다른 글자를 찾아봐요!`
            : isCorrect ? `${spokenLetter}! ${translateText('You found it! Great job!', state.language)}` : `${spokenLetter}. ${translateText('Try another letter!', state.language)}`;
        speak(feedback, state.voice, state.language);
        if (isCorrect) {
          state.reward('find-letter', option.upper);
          setCelebrating(true);
        } else showWrongAnswer(false);
      }} style={{ width: '100%', height: landscape ? Math.min(132, height * 0.31) : 135, borderRadius: 26, backgroundColor: celebrating && option.upper === target.upper ? colors.green : '#FFF0C5', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: landscape ? 48 : 62, fontWeight: '900', color: '#234D66' }}>{option.upper}</Text>
      </Pressable></Animated.View>)}
    </View>
    </View>
    <WrongAnswerMessage message={message} />
    {celebrating && <Animated.View entering={BounceIn.duration(280)} style={{ alignItems: 'center', gap: 12 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={{ fontSize: 23, fontWeight: '900', color: '#478C5E' }}>You found it!</Text><VisualAsset emoji="⭐" size={26} /><VisualAsset emoji="🎉" size={26} /></View><BigButton label={translateText('Next', state.language)} emoji="➡️" attention onPress={() => { setFindRound(createFindLetterRound(available, target.upper)); setRound(round + 1); setCelebrating(false); }} /></Animated.View>}
  </Screen>;
}
