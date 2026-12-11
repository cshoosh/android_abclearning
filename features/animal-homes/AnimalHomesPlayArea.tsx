import React, { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutRectangle } from 'react-native';
import { Text } from '../../components/AppText';
import { AnimalIllustration } from '../../components/AnimalIllustration';
import { VisualAsset } from '../../components/visualAssets';
import { type createAnimalHomeRounds } from '../../data/playActivities';
import { translateLearningWord, translateText, type AppLanguage } from '../../localization';
import { colors, radius, space } from '../../theme/tokens';
import { AnimalHomeJourney } from './AnimalHomeJourney';
import { HabitatCard } from './HabitatCard';

type Props = {
  round: ReturnType<typeof createAnimalHomeRounds>[number];
  index: number;
  total: number;
  answered: boolean;
  hint: number;
  landscape: boolean;
  language: AppLanguage;
  onChoose: (home: string) => void;
  onHear: () => void;
  onArrivalComplete: () => void;
};

export function AnimalHomesPlayArea({ round, index, total, answered, hint, landscape, language, onChoose, onHear, onArrivalComplete }: Props) {
  const [friendLayout, setFriendLayout] = useState<LayoutRectangle | null>(null);
  const [portraitLayout, setPortraitLayout] = useState<LayoutRectangle | null>(null);
  const [choicesLayout, setChoicesLayout] = useState<LayoutRectangle | null>(null);
  const [homeLayouts, setHomeLayouts] = useState<Record<string, LayoutRectangle>>({});
  const source = friendLayout && portraitLayout ? {
    x: friendLayout.x + portraitLayout.x + (portraitLayout.width - 96) / 2,
    y: friendLayout.y + portraitLayout.y + (portraitLayout.height - 96) / 2,
  } : null;
  const homeLayout = homeLayouts[round.home];
  const destination = choicesLayout && homeLayout ? {
    x: choicesLayout.x + homeLayout.x + (homeLayout.width - 96) / 2,
    y: choicesLayout.y + homeLayout.y + 39,
  } : null;

  return (
    <View style={[styles.playArea, landscape && styles.landscape]}>
      <View onLayout={event => setFriendLayout(event.nativeEvent.layout)} style={[styles.friend, landscape && styles.sidePanel]}>
        <Text style={styles.progress}>{translateText(`FRIEND ${index + 1} OF ${total}`, language)}</Text>
        <View onLayout={event => setPortraitLayout(event.nativeEvent.layout)} accessible accessibilityLabel={translateText(round.animal, language)} style={styles.portrait}>
          <View style={answered && styles.hidden}><AnimalIllustration name={round.animal} emoji={round.emoji} size={96} /></View>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={translateText(`Hear ${round.animal}`, language)} style={styles.hear} onPress={onHear}>
          <VisualAsset emoji="🔊" size={24} />
          <Text style={styles.name}>{translateLearningWord(round.animal, language)}</Text>
        </Pressable>
      </View>
      <View onLayout={event => setChoicesLayout(event.nativeEvent.layout)} style={[styles.choices, landscape && styles.sideChoices]}>
        {round.choices.map(home => <HabitatCard
          key={home.id}
          home={home}
          arrived={answered && home.id === round.home}
          hint={home.id === round.home ? hint : 0}
          disabled={answered || !source || !destination}
          language={language}
          onLayout={layout => setHomeLayouts(current => ({ ...current, [home.id]: layout }))}
          onPress={() => onChoose(home.id)}
        />)}
      </View>
      {answered && source && destination && <AnimalHomeJourney
        animal={round.animal}
        emoji={round.emoji}
        source={source}
        destination={destination}
        onComplete={onArrivalComplete}
      />}
    </View>
  );
}

const styles = StyleSheet.create({
  playArea: { width: '100%', gap: space.md, position: 'relative' },
  landscape: { flexDirection: 'row', alignItems: 'stretch' },
  friend: { padding: space.md, borderRadius: radius.lg, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', gap: space.xs },
  sidePanel: { width: '30%' },
  progress: { fontSize: 13, fontWeight: '900', color: colors.muted },
  portrait: { width: 106, height: 106, alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
  hear: { minHeight: 48, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  name: { fontSize: 21, fontWeight: '900', color: colors.navy },
  choices: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'space-between' },
  sideChoices: { flex: 1, width: undefined },
});
