import { Text } from '../../components/AppText';
import React, { useEffect, useMemo, useState } from 'react';
import { PanResponder, Pressable, Text as NativeText, View } from 'react-native';
import { router } from 'expo-router';
import { homeActivities } from '../../data/content';
import { fetchFeaturedActivityIds } from '../../services/firebase/featuredActivitiesConfig';
import { DEFAULT_FEATURED_ACTIVITY_IDS } from '../../services/firebase/featuredActivitiesConfig.shared';
import { useAppStore } from '../../store/useAppStore';
import { colors } from '../../theme/tokens';
import { isRTL, translateText } from '../../localization';
import { playUiSound } from '../../services/uiSoundEvents';
import { getVisualTokens, VisualAsset } from '../../components/visualAssets';

export function FeaturedActivitiesBanner() {
  const language = useAppStore(state => state.language);
  const [activityIds, setActivityIds] = useState<string[]>(DEFAULT_FEATURED_ACTIVITY_IDS);
  const [page, setPage] = useState(0);
  const activityPages = useMemo(() => {
    const activityById = new Map(homeActivities.map(activity => [activity.id, activity]));
    return activityIds.flatMap(id => {
      const activity = activityById.get(id);
      return activity ? [activity] : [];
    });
  }, [activityIds]);
  const activePage = activityPages.length ? page % activityPages.length : 0;
  const activeActivity = activityPages[activePage];
  const activeVisuals = activeActivity ? getVisualTokens(activeActivity.emoji) : [];
  const rtl = isRTL(language);

  useEffect(() => {
    let active = true;
    void fetchFeaturedActivityIds().then(ids => {
      if (!active) return;
      setActivityIds(ids);
      setPage(0);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (activityPages.length < 2) return;
    const timer = setTimeout(() => setPage(current => (current + 1) % activityPages.length), 3500);
    return () => clearTimeout(timer);
  }, [activityPages.length, page]);

  const swipeResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dx) > 28 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderRelease: (_event, gesture) => {
      if (Math.abs(gesture.dx) < 36 || activityPages.length < 2) return;
      const movingToNext = rtl ? gesture.dx > 0 : gesture.dx < 0;
      setPage(current => (current + (movingToNext ? 1 : activityPages.length - 1)) % activityPages.length);
    },
  }), [activityPages.length, rtl]);

  if (!activeActivity) return null;

  return <View style={{ width: '100%', gap: 12 }}>
    <View {...swipeResponder.panHandlers} style={{ width: '100%', overflow: 'hidden', borderRadius: 30 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${translateText(activeActivity.title, language)}. ${translateText(activeActivity.subtitle, language)}`}
        onPress={() => { playUiSound('pop'); router.push(activeActivity.route as never); }}
        style={({ pressed }) => ({
          width: '100%',
          minHeight: 230,
          padding: 22,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: activeActivity.color,
          direction: rtl ? 'rtl' : 'ltr',
          transform: [{ scale: pressed ? 0.99 : 1 }],
        })}
      >
        <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
          <Text style={{ color: '#516B79', fontSize: 12, fontWeight: '900', letterSpacing: 1 }}>FEATURED ACTIVITY</Text>
          <Text style={{ flexShrink: 1, color: colors.ink, fontSize: 25, lineHeight: 30, fontWeight: '900' }}>{translateText(activeActivity.title, language)}</Text>
          <Text numberOfLines={2} style={{ flexShrink: 1, color: '#42667A', fontSize: 14, fontWeight: '700' }}>{translateText(activeActivity.subtitle, language)}</Text>
          <View style={{ alignSelf: 'flex-start', marginTop: 7, borderRadius: 18, paddingHorizontal: 15, paddingVertical: 9, backgroundColor: '#FFFFFFCC' }}>
            <Text style={{ color: colors.ink, fontSize: 14, fontWeight: '900' }}>{translateText('Let’s play!', language)}  →</Text>
          </View>
        </View>
        <View accessibilityElementsHidden style={{ width: 112, flexShrink: 1, minWidth: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          {activeVisuals.map((emoji, index) => <VisualAsset
            key={`${emoji}-${index}`}
            emoji={emoji}
            size={activeVisuals.length > 1 ? 44 : 60}
          />)}
        </View>
      </Pressable>
      <View pointerEvents="none" style={{ position: 'absolute', top: 13, right: 14, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#FFFFFFCC' }}>
        <NativeText style={{ color: colors.ink, fontSize: 12, fontWeight: '900' }}>{activePage + 1} / {activityPages.length}</NativeText>
      </View>
    </View>
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 7 }}>
      {activityPages.map((activity, index) => <Pressable
        key={activity.id}
        accessibilityRole="button"
        accessibilityLabel={`Show activity ${index + 1} of ${activityPages.length}: ${translateText(activity.title, language)}`}
        accessibilityState={{ selected: index === activePage }}
        onPress={() => {
          playUiSound('pop');
          setPage(index);
        }}
        style={{ width: index === activePage ? 23 : 8, height: 8, borderRadius: 8, backgroundColor: index === activePage ? colors.ink : '#B8CDD8' }}
      />)}
    </View>
  </View>;
}
