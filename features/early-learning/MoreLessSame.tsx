import { useState } from "react";
import { ContentPack } from "../activities/ContentPack";
import { Pill, BigButton } from "../../components/ui";
import { useAppStore } from "../../store/useAppStore";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "../../components/AppText";
import { VisualAsset } from "../../components/visualAssets";
import {
  LearningChoice,
  LearningFeedback,
  LearningPanel,
  SessionProgress,
  learningStyles,
} from "../../components/learning/LearningUI";
import { plateCountMessage, type QuantityFriend } from "../../domain/earlyLearning";
import { useEqualPlates, useThreePlates, useQuantities } from "../../hooks/useEarlyLearning";
import { translateText } from "../../localization";
import { colors, radius, space } from "../../theme/tokens";

const answers = [
  { id: "more", label: "More" },
  { id: "less", label: "Less" },
  { id: "same", label: "Same" },
] as const;

function ComparePlates({ fullContent }: { fullContent: boolean }) {
  const game = useQuantities(fullContent);
  const plates = [
    { ...game.round.friends[0], count: game.round.left },
    { ...game.round.friends[1], count: game.round.right },
  ];
  return (
    <>
      <SessionProgress index={game.index} language={game.language} />
      <LearningPanel accent="#FFF0D2">
        <Text style={learningStyles.title}>{game.prompt}</Text>
      </LearningPanel>
      <View style={styles.plates}>
        {plates.map((plate, index) => (
          <Pressable
            key={plate.name}
            accessibilityRole="button"
            accessibilityLabel={translateText(
              plateCountMessage(plate.name, plate.count),
              game.language,
            )}
            accessibilityHint={translateText(
              "Tap a plate to count together.",
              game.language,
            )}
            onPress={() => game.countPlate(plate.name, plate.count)}
            style={[styles.plate, index === 0 && styles.referencePlate]}
          >
            <VisualAsset emoji={plate.emoji} size={52} />
            <Text style={learningStyles.title}>{plate.name}</Text>
            <View style={styles.food}>
              {Array.from({ length: plate.count }, (_, index) => (
                <VisualAsset key={index} emoji={plate.foodEmoji} size={35} />
              ))}
            </View>
          </Pressable>
        ))}
      </View>
      <Text style={learningStyles.caption}>Tap a plate to count together.</Text>
      <View style={learningStyles.grid}>
        {answers.map((answer) => (
          <View key={answer.id} style={learningStyles.cell}>
            <LearningChoice
              label={answer.label}
              language={game.language}
              disabled={game.answered}
              selected={game.answered && game.round.answerId === answer.id}
              onPress={() => game.choose(answer.id)}
            >
              <Text style={learningStyles.title}>{answer.label}</Text>
            </LearningChoice>
          </View>
        ))}
      </View>
      <LearningFeedback {...game} success="You compared the plates!" />
      <Text style={learningStyles.tip}>
        Grown-up tip: give each toy one snack and compare the groups.
      </Text>
    </>
  );
}
const styles = StyleSheet.create({
  modes: { width: '100%', maxWidth: 800, flexDirection: 'row', gap: space.xs, alignItems: 'stretch' },
  mode: { flex: 1 },
  plates: {
    width: "100%",
    maxWidth: 800,
    flexDirection: "row",
    gap: space.sm,
    alignItems: "stretch",
  },
  plate: {
    flex: 1,
    minHeight: 230,
    padding: space.sm,
    gap: space.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: "center",
  },
  referencePlate: { borderColor: colors.orange, backgroundColor: colors.cream },
  food: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignContent: "center",
    gap: space.xs,
    width: "100%",
    minHeight: 100,
  },
});

function Plates({ counts, friends, language, onChoose }: { counts: number[]; friends: QuantityFriend[]; language: import('../../localization').AppLanguage; onChoose?: (index: number) => void }) {
  return <View style={styles.plates}>{counts.map((count, index) => <Pressable key={index} accessibilityRole={onChoose ? 'button' : 'text'} accessibilityLabel={translateText(plateCountMessage(friends[index].name, count), language)} onPress={onChoose ? () => onChoose(index) : undefined} style={styles.plate}>
    <VisualAsset emoji={friends[index].emoji} size={42} />
    <Text style={learningStyles.caption}>{friends[index].name}</Text>
    <View style={styles.food}>{Array.from({ length: count }, (_, piece) => <VisualAsset key={piece} emoji={friends[index].foodEmoji} size={24} />)}</View>
  </Pressable>)}</View>;
}
function ThreePlates() {
  const game = useThreePlates();
  return <><SessionProgress index={game.index} language={game.language} /><Text style={learningStyles.title}>{game.prompt}</Text>
    <Plates friends={game.round.friends} counts={game.round.counts} language={game.language} onChoose={game.choose} />
    <LearningFeedback {...game} success="You found it!" />
  </>;
}
function EqualPlates() {
  const game = useEqualPlates();
  return <><SessionProgress index={game.index} language={game.language} /><Text style={learningStyles.title}>{game.prompt}</Text>
    <Plates friends={game.round.friends} counts={game.counts} language={game.language} />
    {!game.answered && <BigButton label={game.friend.addLabel} emoji={game.friend.foodEmoji} onPress={game.add} />}
    <LearningFeedback {...game} success="Both plates are the same!" />
  </>;
}
export function MoreLessSame() {
  const [mode, setMode] = useState<'compare' | 'three' | 'equal'>('compare');
  const premium = useAppStore(state => state.premium);
  return <ContentPack family="quantities">{(fullContent, openMore) => {
    const active = fullContent ? mode : 'compare';
    function select(next: typeof mode) {
      if (next !== 'compare' && !fullContent) { openMore(); if (!premium) return; }
      setMode(next);
    }
    return <><View style={styles.modes}>
      <Pill compact style={styles.mode} label="Compare" active={active === 'compare'} onPress={() => select('compare')} />
      <Pill compact style={styles.mode} label="3 plates" locked={!premium} active={active === 'three'} onPress={() => select('three')} />
      <Pill compact style={styles.mode} label="Make equal" locked={!premium} active={active === 'equal'} onPress={() => select('equal')} />
    </View>
    {active === 'compare' ? <ComparePlates key="compare" fullContent={fullContent} /> : active === 'three' ? <ThreePlates key="three" /> : <EqualPlates key="equal" />}
    </>;
  }}</ContentPack>;
}
