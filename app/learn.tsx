import { activityAnalytics } from '../services/analytics';
import { Text } from '../components/AppText';
import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { BigButton, Header, Screen } from '../components/ui';
import { getLearnScreenLetters, getSpokenLearningWord, getSpokenLetterName } from '../data/learningLetters';
import { speak } from '../services/audio';
import { useAppStore } from '../store/useAppStore';
import { canAccessLetter } from '../domain/access';
import { colors } from '../theme/tokens';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { translateLearningWord, translateText } from '../localization';
import { AnimalIllustration } from '../components/AnimalIllustration';
import { animals } from '../data/content';
import { LETTER_PROMO_VIDEO_IDS } from '../data/letterPromoVideos';
import { requestBackgroundMusicResume } from '../services/backgroundMusicEvents';
import { VisualAsset } from '../components/visualAssets';
import { WebView } from 'react-native-webview';

export default function Learn() {
  const [index, setIndex] = useState(0);
  const [video, setVideo] = useState<{ id: string; title: string } | null>(null);
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const premium = useAppStore(state => state.premium);
  const language = useAppStore(state => state.language);
  const patch = useAppStore(state => state.patch);
  const alphabet = getLearnScreenLetters(language);
  const item = alphabet[index];
  const locked = !canAccessLetter(index, premium);
  const promoVideoId = LETTER_PROMO_VIDEO_IDS[item.upper];
  const videoLanguage = language === 'en' ? 'en' : language;
  const getVideoUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&autoplay=1&rel=0&hl=${videoLanguage}&cc_lang_pref=${videoLanguage}&cc_load_policy=1`;
  const openPromoVideo = () => {
    if (promoVideoId) activityAnalytics.action('video_open');
    if (promoVideoId) setVideo({ id: promoVideoId, title: `Letter ${item.upper} video` });
  };

  useEffect(() => {
    const key = language === 'ur' ? `ur:${item.upper}` : item.upper;
    if (!locked) activityAnalytics.interact('learn');
    patch({ viewedLetters: [...new Set([...useAppStore.getState().viewedLetters, key])] });
  }, [index, item.upper, language, patch, locked]);

  return <Screen>
    <Header title="Learn ABC" right={<Text style={{ fontSize: 14, fontWeight: '900', color: colors.ink }}>{index + 1} / {alphabet.length}</Text>} />
    {locked ? <Animated.View entering={FadeInDown.duration(220)} layout={LinearTransition.duration(180)} style={{ width: '100%', minHeight: 370, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF1C7', borderRadius: 30, padding: 26, gap: 14 }}>
      <VisualAsset emoji="🔒" size={76} /><Text style={{ fontSize: 25, fontWeight: '900', color: colors.ink, textAlign: 'center' }}>More letters are waiting!</Text>
      <Text style={{ fontSize: 16, color: colors.muted, textAlign: 'center' }}>Ask a grown-up to open the Parent area.</Text>
      {promoVideoId && <BigButton label={`Watch the Letter ${item.upper} video`} emoji="▶️" small color="#DFF3FC" onPress={openPromoVideo} />}
      <BigButton label="For grown-ups" emoji="👨‍👩‍👧" onPress={() => { activityAnalytics.locked(); router.push('/parent-gate'); }} />
    </Animated.View> : <Animated.View key={index} entering={FadeIn.duration(180)} exiting={FadeOut.duration(100)} layout={LinearTransition.duration(180)} style={{ width: '100%', alignItems: 'center', gap: 14 }}>
      <View style={{ width: '100%', minHeight: landscape ? Math.min(265, height - 150) : width > 650 ? 420 : 365, borderRadius: 36, backgroundColor: '#FFF1C7', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingVertical: landscape ? 8 : 14 }}>
        <View style={{ position: 'absolute', top: 12, left: 18 }}><VisualAsset emoji="☁️" size={44} /></View>
        <View style={{ position: 'absolute', right: 10, bottom: 18 }}><VisualAsset emoji="🌿" size={44} /></View>
        <Pressable accessibilityLabel={language === 'ur' ? `حرف ${item.upper} سنیں` : translateText(`Hear the letter ${item.upper}`, language)} onPress={() => speak(getSpokenLetterName(item, language), true, language)} style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          {item.upper === item.lower
            ? <Text style={{ fontSize: landscape ? 112 : 150, fontWeight: '900', color: '#F08A4B' }}>{item.upper}</Text>
            : <><Text style={{ fontSize: landscape ? 102 : width > 650 ? 150 : 126, fontWeight: '900', color: '#F08A4B' }}>{item.upper}</Text><Text style={{ fontSize: landscape ? 64 : width > 650 ? 94 : 78, fontWeight: '900', color: '#F5B637' }}>{item.lower}</Text></>}
        </Pressable>
        <Pressable accessibilityLabel={translateText(`Hear ${item.word}`, language)} onPress={() => speak(getSpokenLearningWord(item.word, language), true, language)} style={{ alignItems: 'center', marginTop: 1 }}>
          {animals.some(animal => animal.name === item.word)
            ? <AnimalIllustration name={item.word} emoji={item.emoji} size={landscape ? 54 : width > 650 ? 94 : 76} />
            : <VisualAsset emoji={item.emoji} assetId={item.visualAsset} size={landscape ? 64 : width > 650 ? 108 : 88} />}
          <Text translate={false} style={{ fontSize: landscape ? 19 : 25, fontWeight: '900', color: colors.ink, marginTop: 5 }}>{translateLearningWord(item.word, language)}{language === 'ur' || language === 'ko' ? '' : '!'}</Text>
        </Pressable>
        {item.animal && <Pressable accessibilityRole="button" accessibilityLabel={translateText(`Hear ${item.animal}`, language)} onPress={() => speak(translateLearningWord(item.animal!, language), true, language)} style={{ marginTop: 9, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#FFFFFFD9', flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <AnimalIllustration name={item.animal} emoji={item.animalEmoji ?? '🐾'} size={40} />
          <Text style={{ fontSize: 19, fontWeight: '900', color: colors.ink }}>{translateLearningWord(item.animal, language)}</Text>
          <VisualAsset emoji="🔊" size={23} />
        </Pressable>}
        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 8 }}>Tap a letter, picture or animal friend</Text>
      </View>
      {promoVideoId && <BigButton label={`Watch the Letter ${item.upper} video`} emoji="▶️" small color="#DFF3FC" onPress={openPromoVideo} />}
      <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BigButton label="Back" emoji="⬅️" color="#DFF3FC" onPress={() => setIndex(Math.max(0, index - 1))} />
        <Pressable accessibilityRole="button" accessibilityLabel={translateText('Hear this letter and word again', language)} onPress={() => speak(`${getSpokenLetterName(item, language)}. ${getSpokenLearningWord(item.word, language)}.`, true, language)} style={{ width: 58, height: 58, borderRadius: 25, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' }}><VisualAsset emoji="🔊" size={34} /></Pressable>
        <BigButton label="Next" emoji="➡️" color={colors.yellow} attention onPress={() => setIndex(current => Math.min(alphabet.length - 1, current + 1))} />
      </View>
    </Animated.View>}
    {landscape
      ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ width: '100%', flexGrow: 0 }} contentContainerStyle={{ flexDirection: 'row', justifyContent: 'center', gap: 7, paddingVertical: 2 }}>{alphabet.map((letter, n) => {
        const letterLocked = !canAccessLetter(n, premium);
        return <Pressable key={letter.upper} accessibilityRole="button" accessibilityLabel={translateText(letterLocked ? `Unlock letter ${letter.upper}` : `Letter ${letter.upper}`, language)} onPress={() => letterLocked ? (activityAnalytics.locked(), router.push('/parent-gate')) : setIndex(n)} style={{ width: 38, height: 38, borderRadius: 14, backgroundColor: n === index ? colors.yellow : '#fff', alignItems: 'center', justifyContent: 'center', opacity: letterLocked ? 0.72 : 1 }}>{letterLocked ? <VisualAsset emoji="🔒" size={25} /> : <Text style={{ fontWeight: '900', color: colors.ink }}>{letter.upper}</Text>}</Pressable>;
      })}</ScrollView>
      : <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7, marginTop: 9 }}>{alphabet.map((letter, n) => {
        const letterLocked = !canAccessLetter(n, premium);
        return <Pressable key={letter.upper} accessibilityRole="button" accessibilityLabel={translateText(letterLocked ? `Unlock letter ${letter.upper}` : `Letter ${letter.upper}`, language)} onPress={() => letterLocked ? (activityAnalytics.locked(), router.push('/parent-gate')) : setIndex(n)} style={{ width: 38, height: 38, borderRadius: 14, backgroundColor: n === index ? colors.yellow : '#fff', alignItems: 'center', justifyContent: 'center', opacity: letterLocked ? 0.72 : 1 }}>{letterLocked ? <VisualAsset emoji="🔒" size={25} /> : <Text style={{ fontWeight: '900', color: colors.ink }}>{letter.upper}</Text>}</Pressable>;
      })}</View>}
    <Modal visible={video !== null} transparent animationType="fade" statusBarTranslucent onRequestClose={() => { setVideo(null); requestBackgroundMusicResume(); }}>
      <View style={styles.videoBackdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel={translateText('Close', language)} onPress={() => { setVideo(null); requestBackgroundMusicResume(); }} style={StyleSheet.absoluteFill} />
        <View style={[styles.videoPanel, { width: Math.min(width - 32, 760) }]}>
          <View style={styles.videoHeader}>
            <Text style={styles.videoTitle}>{video ? translateText(video.title, language) : ''}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={translateText('Close', language)} onPress={() => { setVideo(null); requestBackgroundMusicResume(); }} style={styles.videoClose}><VisualAsset emoji="✕" size={20} /></Pressable>
          </View>
          {video && <View style={styles.videoFrame}>
            <WebView
              key={video.id}
              source={Platform.OS === 'web'
                ? { uri: getVideoUrl(video.id) }
                : {
                    html: `<html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="margin:0;background:#000"><iframe title="ABC Friends video" width="100%" height="100%" src="${getVideoUrl(video.id)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position:absolute;inset:0;width:100%;height:100%"></iframe></body></html>`,
                    baseUrl: 'https://com.abckids.learning/',
                  }}
              style={styles.webView}
              allowsFullscreenVideo
              mediaPlaybackRequiresUserAction={false}
              javaScriptEnabled
              domStorageEnabled
              allowsInlineMediaPlayback
              originWhitelist={['*']}
            />
          </View>}
        </View>
      </View>
    </Modal>
  </Screen>;
}

const styles = StyleSheet.create({
  videoBackdrop: { flex: 1, backgroundColor: 'rgba(20, 40, 55, 0.72)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  videoPanel: { backgroundColor: '#FFF9E9', borderRadius: 24, padding: 12, gap: 10, overflow: 'hidden' },
  videoHeader: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 6 },
  videoTitle: { fontSize: 18, fontWeight: '900', color: colors.ink },
  videoClose: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  videoFrame: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: 16, overflow: 'hidden' },
  webView: { flex: 1, backgroundColor: '#000' },
});
