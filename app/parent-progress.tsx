import { FREE_LETTER_COUNT } from '../domain/contentAccess';
import React from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Text } from '../components/AppText';
import { ParentPage } from '../components/ParentPage';
import { Header } from '../components/ui';
import { getLearnScreenLetters, getLearningLetters } from '../data/learningLetters';
import { getSuggestedPracticeLetter, getWeeklyActivitySummary } from '../domain/parentInsights';
import { translateText } from '../localization';
import { useAppStore } from '../store/useAppStore';
import { VisualAsset } from '../components/visualAssets';

export default function Progress() {
  const progress = useAppStore();
  const letters = getLearningLetters(progress.language);
  const learnLetters = getLearnScreenLetters(progress.language);
  const belongsToLanguage = (key: string) => progress.language === 'ur'
    ? key.startsWith('ur:')
    : !key.startsWith('ur:');
  const exploredKeys = new Set(learnLetters.map(letter => progress.language === 'ur' ? `ur:${letter.upper}` : letter.upper));
  const exploredCount = progress.viewedLetters.filter(key => belongsToLanguage(key) && exploredKeys.has(key)).length;
  const tracedCount = progress.tracedLetters.filter(belongsToLanguage).length;
  const weekly = getWeeklyActivitySummary(progress.activityHistory, Date.now());
  const availableLetters = progress.premium ? letters : letters.slice(0, FREE_LETTER_COUNT);
  const practiceLetter = getSuggestedPracticeLetter(availableLetters, progress.viewedLetters, progress.tracedLetters, progress.language === 'ur' ? 'ur' : 'en');
  const isUrdu = progress.language === 'ur';
  const stats = [
    ['Letters explored', exploredCount, learnLetters.length, '🔤'],
    ['Letters traced', tracedCount, letters.length, '✍️'],
    ['Activities played', progress.activities.length, 8, '🎮'],
    ['Stars earned', progress.stars, null, '⭐'],
  ] as const;
  const weeklySummary = progress.language === 'ko'
    ? `${weekly.activities}개 활동 완료 · ${weekly.activeDays}일 놀이함`
    : `${weekly.activities} ${translateText('activities completed', progress.language)} · ${weekly.activeDays} ${translateText('days played', progress.language)}`;

  return <ParentPage>
    <Header title="Child Progress" />
    <View style={{ width: '100%', padding: 18, backgroundColor: '#E8F6FF', borderRadius: 22, marginTop: 5, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <VisualAsset emoji="📅" size={22} />
        <Text style={{ fontSize: 17, fontWeight: '900', color: '#19334D' }}>This week</Text>
      </View>
      {weekly.activities > 0
        ? <Text translate={false} style={{ fontSize: 16, fontWeight: '800', color: '#42667A' }}>{weeklySummary}</Text>
        : <Text style={{ fontSize: 15, fontWeight: '700', color: '#42667A' }}>No activities completed in the last 7 days.</Text>}
    </View>
    <View style={{ width: '100%', padding: 18, backgroundColor: '#FFF4D6', borderRadius: 22, marginTop: 8, gap: 9 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <VisualAsset emoji="💡" size={22} />
        <Text style={{ fontSize: 17, fontWeight: '900', color: '#19334D' }}>Practice suggestion</Text>
      </View>
      {practiceLetter ? <>
        <View style={{ flexDirection: isUrdu ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: '#42667A' }}>Trace this letter together:</Text>
          <Text translate={false} style={{ fontSize: 30, fontWeight: '900', color: '#F08A4B' }}>{practiceLetter.upper}</Text>
          <Text translate={false} style={{ fontSize: 16, fontWeight: '800', color: '#42667A' }}>({practiceLetter.word})</Text>
        </View>
        <View style={{ gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <VisualAsset emoji="👨‍👩‍👧" size={18} />
            <Text style={{ fontSize: 13, fontWeight: '900', color: '#607989' }}>Grown-up tip</Text>
          </View>
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#607989' }}>Trace the letter in the air together, then find something that begins with it.</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/tracing', params: { letter: practiceLetter.upper } })} style={{ alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 11, borderRadius: 16, backgroundColor: '#fff' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <VisualAsset emoji="✍️" size={20} />
            <Text style={{ fontSize: 14, fontWeight: '900', color: '#19334D' }}>Trace a Letter</Text>
          </View>
        </Pressable>
      </> : <Text style={{ fontSize: 15, fontWeight: '700', color: '#42667A' }}>You have tried every available letter. Revisit a favorite together!</Text>}
    </View>
    {stats.map(([label, value, total, emoji]) => <View key={label} style={{ width: '100%', padding: 18, backgroundColor: '#fff', borderRadius: 22, marginTop: 5 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><VisualAsset emoji={emoji} size={24} /><Text translate={false} style={{ fontSize: 17, fontWeight: '900', color: '#19334D' }}>{translateText(label, progress.language)}</Text></View>
        <Text style={{ fontSize: 18, fontWeight: '900', color: '#50829B' }}>{value}{total ? ` / ${total}` : ''}</Text>
      </View>
      {total && <View style={{ height: 9, backgroundColor: '#E9F0F3', borderRadius: 10, marginTop: 12 }}>
        <View style={{ height: 9, backgroundColor: '#79CE94', borderRadius: 10, width: `${Math.min(100, Number(value) / Number(total) * 100)}%` }} />
      </View>}
    </View>)}
    <Text style={{ fontSize: 13, color: '#687B89', marginTop: 15 }}>Progress is stored on this device. It is a play summary, not an educational assessment.</Text>
  </ParentPage>;
}
