import { requiresPremiumActivity } from '../../domain/activityAccess';
import { ActivityIcon, hasActivityIcon } from '../../components/ActivityIcon';
import { activityAnalytics } from '../../services/analytics';
import { Text } from '../../components/AppText';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text as NativeText, View } from 'react-native';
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
  const premium = useAppStore(state => state.premium);
  const language = useAppStore(state => state.language);
  const [activityIds, setActivityIds] = useState<string[]>(DEFAULT_FEATURED_ACTIVITY_IDS);
  const [page, setPage] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const listRef = useRef<FlatList<(typeof homeActivities)[number]>>(null);
  const activityPages = useMemo(() => {
    const activityById = new Map(homeActivities.map(activity => [activity.id, activity]));
    return activityIds.flatMap(id => {
      const activity = activityById.get(id);
      return activity ? [activity] : [];
    });
  }, [activityIds]);
  const activePage = activityPages.length ? page % activityPages.length : 0;
  const activeActivity = activityPages[activePage];
  const rtl = isRTL(language);
  const orderedActivities = useMemo(
    () => rtl ? [...activityPages].reverse() : activityPages,
    [activityPages, rtl],
  );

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
    if (!viewportWidth) return;
    const initialPhysicalIndex = rtl ? activityPages.length - 1 : 0;
    listRef.current?.scrollToOffset({ offset: initialPhysicalIndex * viewportWidth, animated: false });
  }, [activityPages.length, rtl, viewportWidth]);

  const scrollToPage = useCallback((nextPage: number, animated = true) => {
    const nextPhysicalIndex = rtl ? activityPages.length - 1 - nextPage : nextPage;
    listRef.current?.scrollToOffset({ offset: nextPhysicalIndex * viewportWidth, animated });
    setPage(nextPage);
  }, [activityPages.length, rtl, viewportWidth]);

  useEffect(() => {
    if (activityPages.length < 2 || viewportWidth === 0 || isInteracting) return;
    const timer = setTimeout(() => {
      const nextPage = (activePage + 1) % activityPages.length;
      scrollToPage(nextPage);
    }, 3500);
    return () => clearTimeout(timer);
  }, [activePage, activityPages.length, isInteracting, scrollToPage, viewportWidth]);

  if (!activeActivity) return null;

  const renderActivityCard = (activity: typeof activeActivity) => {
    const locked = requiresPremiumActivity(activity.route) && !premium;
    const visuals = getVisualTokens(activity.emoji);
    return <Pressable
      accessibilityRole="button"
      accessibilityHint={locked ? translateText('Premium activity. Ask a grown-up to unlock.', language) : undefined}
      accessibilityLabel={`${translateText(activity.title, language)}. ${translateText(activity.subtitle, language)}`}
      onPress={() => { playUiSound('pop'); activityAnalytics.selectActivity(activity.route, 'featured'); router.push(activity.route as never); }}
      style={({ pressed }) => ({
        width: viewportWidth,
        minHeight: 230,
        padding: 22,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: activity.color,
        direction: rtl ? 'rtl' : 'ltr',
        transform: [{ scale: pressed ? 0.99 : 1 }],
      })}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
        <Text style={{ flexShrink: 1, color: colors.ink, fontSize: 25, lineHeight: 30, fontWeight: '900' }}>{translateText(activity.title, language)}</Text>
        <Text numberOfLines={2} style={{ flexShrink: 1, color: '#42667A', fontSize: 14, fontWeight: '700' }}>{translateText(activity.subtitle, language)}</Text>
        <View style={{ alignSelf: 'flex-start', marginTop: 7, borderRadius: 18, paddingHorizontal: 15, paddingVertical: 9, backgroundColor: '#FFFFFFCC' }}>
          <Text style={{ color: colors.ink, fontSize: 14, fontWeight: '900' }}>{locked ? '🔒 ' : ''}{translateText(locked ? 'Premium' : 'Let’s play!', language)}  →</Text>
        </View>
      </View>
      <View accessibilityElementsHidden style={{ width: 112, flexShrink: 1, minWidth: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        {hasActivityIcon(activity.id) ? <ActivityIcon id={activity.id} size={88} /> : visuals.map((emoji, index) => <VisualAsset
          key={`${emoji}-${index}`}
          emoji={emoji}
          size={visuals.length > 1 ? 44 : 60}
        />)}
      </View>
    </Pressable>;
  };

  return <View style={{ width: '100%', gap: 12 }}>
    <View
      onLayout={event => setViewportWidth(event.nativeEvent.layout.width)}
      style={{ width: '100%', overflow: 'hidden', borderRadius: 30 }}
    >
      <FlatList
        key={rtl ? 'featured-rtl' : 'featured-ltr'}
        ref={listRef}
        data={orderedActivities}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        scrollEnabled={activityPages.length > 1}
        keyExtractor={activity => activity.id}
        getItemLayout={(_data, index) => ({ length: viewportWidth, offset: viewportWidth * index, index })}
        renderItem={({ item }) => <View style={{ width: viewportWidth }}>{renderActivityCard(item)}</View>}
        onScrollBeginDrag={() => setIsInteracting(true)}
        onScrollEndDrag={() => setIsInteracting(false)}
        onMomentumScrollEnd={event => {
          const physicalPage = Math.round(event.nativeEvent.contentOffset.x / Math.max(1, viewportWidth));
          const logicalPage = rtl ? activityPages.length - 1 - physicalPage : physicalPage;
          setPage(Math.max(0, Math.min(activityPages.length - 1, logicalPage)));
          setIsInteracting(false);
        }}
      />
      <View pointerEvents="none" style={{ position: 'absolute', top: 13, right: 14, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#FFFFFFCC' }}>
        <NativeText style={{ color: colors.ink, fontSize: 12, fontWeight: '900' }}>{activePage + 1} / {activityPages.length}</NativeText>
      </View>
    </View>
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 7 }}>
      {activityPages.map((activity, index) => <Pressable
        key={activity.id}
        accessibilityRole="button"
        accessibilityLabel={translateText(`Show activity ${index + 1} of ${activityPages.length}: ${translateText(activity.title, language)}`, language)}
        accessibilityState={{ selected: index === activePage }}
        onPress={() => {
          playUiSound('pop');
          setIsInteracting(false);
          scrollToPage(index);
        }}
        style={{ width: index === activePage ? 23 : 8, height: 8, borderRadius: 8, backgroundColor: index === activePage ? colors.ink : '#B8CDD8' }}
      />)}
    </View>
  </View>;
}
