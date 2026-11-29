import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Text } from '../components/AppText';
import { BigButton, Header, Pill, Screen, WrongAnswerMessage } from '../components/ui';
import { useWrongAnswerFeedback } from '../hooks/useWrongAnswerFeedback';
import { speak } from '../services/audio';
import { useAppStore } from '../store/useAppStore';
import { canAccessMiniGame } from '../domain/access';
import { createMiniGameRound, miniGames } from '../domain/miniGames';
import type { MiniGameId, MiniGameOption } from '../domain/miniGames';
import { translateText } from '../localization';
import { playUiSound } from '../services/uiSoundEvents';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { getVisualSource, VisualAsset } from '../components/visualAssets';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getLearningLetters, getSpokenLetterName } from '../data/learningLetters';

const letterChoiceGames = new Set(['balloon-pop', 'first-letter', 'letter-bubbles']);

const optionColors = ['#FFE1BA', '#C6EAF7', '#D9F2CE', '#E6D9FA'];
const balloonPopAnimation = require('../assets/lottie/balloon-pop.json');
const bubblePopAnimation = require('../assets/lottie/bubble-pop.json');

const miniGameIntros: Record<MiniGameId, { en: string; ar: string; ur: string; ko: string }> = {
  'balloon-pop': {
    en: 'Let’s pop a balloon! Listen for the letter and find it.',
    ar: 'هيا نفقع البالون! استمع إلى الحرف وابحث عنه.',
    ur: 'آؤ غبارہ پھوڑیں! حرف سنیں اور اسے تلاش کریں۔',
    ko: '풍선을 터뜨려 봐요! 글자를 듣고 찾아요.',
  },
  'animal-match': {
    en: 'Let’s match animals to their starting letters! Listen and choose.',
    ar: 'هيا نطابق الحيوانات مع الحروف التي تبدأ بها أسماؤها! استمع واختر.',
    ur: 'آؤ جانوروں کو ان کے پہلے حرف سے ملائیں! سنیں اور چنیں۔',
    ko: '동물과 이름의 첫 글자를 짝지어 봐요! 듣고 골라요.',
  },
  'first-letter': {
    en: 'Let’s find the first letter in each animal’s name!',
    ar: 'هيا نبحث عن الحرف الأول في اسم كل حيوان!',
    ur: 'آؤ ہر جانور کے نام کا پہلا حرف تلاش کریں!',
    ko: '동물 이름의 첫 글자를 찾아봐요!',
  },
  'color-pop': {
    en: 'Let’s play with colors! Listen and find the right color.',
    ar: 'هيا نلعب بالألوان! استمع واختر اللون الصحيح.',
    ur: 'آؤ رنگوں سے کھیلیں! سنیں اور صحیح رنگ تلاش کریں۔',
    ko: '색깔 놀이를 해요! 듣고 알맞은 색을 찾아요.',
  },
  'shape-hunt': {
    en: 'Let’s hunt for shapes! Listen and find the right shape.',
    ar: 'هيا نبحث عن الأشكال! استمع واختر الشكل الصحيح.',
    ur: 'آؤ شکلیں ڈھونڈیں! سنیں اور صحیح شکل تلاش کریں۔',
    ko: '모양을 찾아봐요! 듣고 알맞은 모양을 골라요.',
  },
  'count-stars': {
    en: 'Let’s count the stars together! Listen and choose the number.',
    ar: 'هيا نعدّ النجوم معًا! استمع واختر العدد.',
    ur: 'آؤ مل کر ستارے گنیں! سنیں اور تعداد چنیں۔',
    ko: '별을 함께 세어 봐요! 듣고 숫자를 골라요.',
  },
  'animal-puzzle': {
    en: 'Let’s solve an animal puzzle! Listen and find the animal.',
    ar: 'هيا نحلّ أحجية الحيوانات! استمع وابحث عن الحيوان.',
    ur: 'آؤ جانوروں کی پہیلی حل کریں! سنیں اور جانور تلاش کریں۔',
    ko: '동물 퍼즐을 풀어 봐요! 듣고 동물을 찾아요.',
  },
  'letter-bubbles': {
    en: 'Let’s pop letter bubbles! Listen and find the matching letter.',
    ar: 'هيا نفقع فقاعات الحروف! استمع وابحث عن الحرف المطابق.',
    ur: 'آؤ حروف والے بلبلے پھوڑیں! سنیں اور ملتا ہوا حرف تلاش کریں۔',
    ko: '글자 거품을 터뜨려 봐요! 듣고 같은 글자를 찾아요.',
  },
};

export default function Games() {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const state = useAppStore();
  const [gameIndex, setGameIndex] = useState(0);
  const [round, setRound] = useState(() => createMiniGameRound(miniGames[0].id, undefined, Math.random, state.language));
  const [done, setDone] = useState(false);
  const [poppingOptionId, setPoppingOptionId] = useState<string | null>(null);
  const [popping, setPopping] = useState(false);
  const game = miniGames[gameIndex];
  const { message, showWrongAnswer } = useWrongAnswerFeedback(state.voice, state.language);

  useEffect(() => {
    if (!state.hydrated) return;
    speak(miniGameIntros[game.id][state.language], state.voice, state.language);
  }, [game.id, state.hydrated, state.language, state.voice]);

  function chooseGame(index: number) {
    const next = miniGames[index];
    if (!canAccessMiniGame(index, state.premium)) {
      router.push('/parent-gate');
      return;
    }
    if (index === gameIndex) speak(miniGameIntros[next.id][state.language], state.voice, state.language);
    setPopping(false);
    setPoppingOptionId(null);
    setGameIndex(index);
    setRound(createMiniGameRound(next.id, undefined, Math.random, state.language));
    setDone(false);
  }

  function finishAnswer(announce = true) {
    state.reward(game.title, round.targetId);
    setDone(true);
    if (announce) speak('Hooray! You did it!', state.voice, state.language);
  }

  function answer(option: MiniGameOption) {
    if (done || popping) return;
    const hasDedicatedPopSound = game.id === 'balloon-pop' || game.id === 'letter-bubbles';
    if (!hasDedicatedPopSound || option.id !== round.answerId) playUiSound('pop');
    const isCorrect = option.id === round.answerId;
    const isLetterOption = letterChoiceGames.has(game.id);
    const selectedLetter = isLetterOption
      ? getLearningLetters(state.language).find(item => item.upper === option.label || item.lower === option.label)
      : undefined;
    if (selectedLetter) {
      const spokenLetter = getSpokenLetterName(selectedLetter, state.language);
      const letterFeedback = state.language === 'ur'
        ? isCorrect ? `${spokenLetter}! شاباش!` : `${spokenLetter}. دوبارہ کوشش کریں!`
        : isCorrect ? `${spokenLetter}! You found it!` : `${spokenLetter}. Try another letter!`;
      speak(letterFeedback, state.voice, state.language);
    }
    if (isCorrect) {
      if (game.id === 'balloon-pop' || game.id === 'letter-bubbles') {
        playUiSound(game.id === 'balloon-pop' ? 'balloon-pop' : 'bubble-pop');
        setPoppingOptionId(option.id);
        setPopping(true);
      } else {
        finishAnswer(!isLetterOption);
      }
    } else {
      showWrongAnswer(!isLetterOption);
    }
  }

  function advance() {
    setPoppingOptionId(null);
    setRound(createMiniGameRound(game.id, round.targetId, Math.random, state.language));
    setDone(false);
  }

  function renderVisual() {
    if (round.visual.count) {
      return <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 270 }}>
        {Array.from({ length: round.visual.count }, (_, index) => <VisualAsset key={index} emoji="⭐" size={34} />)}
      </View>;
    }
    return <View style={{ minHeight: 62, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 8 }}>
      {round.visual.name
        ? <AnimalIllustration name={round.visual.name} emoji={round.visual.emoji ?? '🐾'} size={52} />
        : round.visual.emoji && <VisualAsset emoji={round.visual.emoji} size={game.id === 'first-letter' ? 38 : 48} />}
      {round.visual.text && <Text style={{ fontSize: game.id === 'first-letter' ? 26 : 46, fontWeight: '900', color: '#244968', textAlign: 'center' }}>{round.visual.text}</Text>}
    </View>;
  }

  function optionBackground(option: MiniGameOption, index: number) {
    if (game.id === 'color-pop' || game.id === 'shape-hunt' || game.id === 'animal-match' || game.id === 'animal-puzzle') {
      return option.color ?? optionColors[index % optionColors.length];
    }
    return optionColors[index % optionColors.length];
  }

  function optionEmoji(option: MiniGameOption) {
    if (game.id === 'balloon-pop') return '🎈';
    if (game.id === 'letter-bubbles') return '🫧';
    if (game.id === 'first-letter') return undefined;
    return option.emoji;
  }

  return <Screen>
    <Header title="Mini Games" />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 2 }} style={{ width: '100%', flexGrow: 0, flexShrink: 0 }}>
      {miniGames.map((item, index) => {
        const locked = !canAccessMiniGame(index, state.premium);
        return <Pill
          key={item.id}
          label={locked ? `🔒 ${item.tab}` : item.tab}
          active={gameIndex === index}
          onPress={() => chooseGame(index)}
        />;
      })}
    </ScrollView>

    <View style={{ width: '100%', minHeight: landscape ? Math.min(190, height * 0.48) : 0, flexDirection: landscape ? 'row' : 'column', alignItems: 'stretch', justifyContent: 'space-between', gap: landscape ? 12 : 8 }}>
    <View style={{ width: landscape ? '32%' : '100%', minHeight: landscape ? Math.min(150, height * 0.42) : 112, padding: landscape ? 12 : 10, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: game.color, gap: landscape ? 6 : 3 }}>
      <Text style={{ fontSize: 16, fontWeight: '800', color: '#567082', textAlign: 'center' }}>{round.prompt}</Text>
      {renderVisual()}
      <Pressable accessibilityRole="button" accessibilityLabel={translateText('Listen to the question', state.language)} onPress={() => speak(round.prompt, true, state.language)} style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><VisualAsset emoji="🔊" size={22} /><Text style={{ fontSize: 17 }}>Listen</Text></View>
      </Pressable>
    </View>

    <View style={{ width: landscape ? '66%' : '100%', minHeight: landscape ? 0 : 178, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'stretch', gap: 8, marginTop: landscape ? 0 : 4 }}>
      {round.options.map((option, index) => (
        <Pressable
          key={option.id}
          accessibilityRole="button"
          accessibilityLabel={translateText(option.label, state.language)}
          accessibilityState={{ disabled: done || popping }}
          disabled={done || popping}
          onPress={() => answer(option)}
          style={({ pressed }) => ({ width: '48%', flexGrow: 1, minHeight: landscape ? Math.min(78, height * 0.23) : 70, maxHeight: landscape ? Math.min(112, height * 0.31) : undefined, borderRadius: 24, padding: 8, backgroundColor: optionBackground(option, index), alignItems: 'center', justifyContent: 'center', gap: 3, opacity: pressed ? 0.82 : 1, borderWidth: done && option.id === round.answerId ? 3 : 0, borderColor: '#4C9561' })}
        >
          {(game.id === 'balloon-pop' || game.id === 'letter-bubbles') && poppingOptionId === option.id
            ? done
              ? <VisualAsset emoji="✨" size={42} />
              : <LottieView
                key={`${game.id}-${round.targetId}`}
                source={game.id === 'balloon-pop' ? balloonPopAnimation : bubblePopAnimation}
                autoPlay
                loop={false}
                onAnimationFinish={cancelled => {
                  if (cancelled) return;
                  finishAnswer(!letterChoiceGames.has(game.id));
                  setPopping(false);
                }}
                style={{ width: 76, height: 76 }}
              />
            : optionEmoji(option) && <AnimalIllustration name={option.name ?? ''} emoji={optionEmoji(option)!} size={50} />}
          {game.id === 'count-stars' && <VisualAsset emoji="⭐" size={34} />}
          <Text style={{ fontSize: game.id === 'count-stars' ? 28 : 19, fontWeight: '900', color: '#19334D', textAlign: 'center' }}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
    </View>

    <View style={{ width: '100%', minHeight: done ? 108 : message ? 66 : 0, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <WrongAnswerMessage message={message} />
      {done && <BigButton label="Next" emoji="➡️" attention onPress={advance} />}
    </View>
    {done && <ConfettiOverlay width={width} height={height} />}
  </Screen>;
}

const confetti = ['🎉', '✨', '⭐', '🎊', '💛', '🌟', '🎈', '🟣', '🔵', '🟢', '🎉', '✨', '⭐', '🎊', '💛', '🌟', '🎈', '🟣', '🔵', '🟢'];
function ConfettiOverlay({ width, height }: { width: number; height: number }) {
  const [visible, setVisible] = React.useState(true);
  useEffect(() => {
    const timeout = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(timeout);
  }, []);
  if (!visible) return null;
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 10, overflow: 'hidden' }]}>
    {confetti.map((item, index) => <AnimatedConfetti key={`${item}-${index}`} item={item} index={index} width={width} height={height} />)}
  </View>;
}

function AnimatedConfetti({ item, index, width, height }: { item: string; index: number; width: number; height: number }) {
  const left = (index * 47 + 13) % Math.max(1, width - 32);
  const top = (index * 83 + 5) % Math.max(1, height - 40);
  const size = index % 3 === 0 ? 30 : 24;
  return <Animated.Image source={getVisualSource(item)} resizeMode="contain" entering={FadeInDown.delay((index % 10) * 50).duration(420)} style={{ position: 'absolute', left, top, width: size, height: size }} />;
}
