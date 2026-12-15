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
import { plateCountMessage } from "../../domain/earlyLearning";
import { useQuantities } from "../../hooks/useEarlyLearning";
import { translateText } from "../../localization";
import { colors, radius, space } from "../../theme/tokens";

const answers = [
  { id: "more", label: "More", emoji: "🍎" },
  { id: "less", label: "Less", emoji: "🍃" },
  { id: "same", label: "Same", emoji: "⚖️" },
] as const;

export function MoreLessSame() {
  const game = useQuantities();
  const plates = [
    { id: "lion", name: "Lion", emoji: "🦁", count: game.round.left },
    { id: "rabbit", name: "Rabbit", emoji: "🐰", count: game.round.right },
  ];
  return (
    <>
      <SessionProgress index={game.index} language={game.language} />
      <LearningPanel accent="#FFF0D2">
        <Text style={learningStyles.title}>{game.prompt}</Text>
      </LearningPanel>
      <View style={styles.plates}>
        {plates.map((plate) => (
          <Pressable
            key={plate.id}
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
            style={[styles.plate, plate.id === "lion" && styles.lionPlate]}
          >
            <VisualAsset emoji={plate.emoji} size={52} />
            <Text style={learningStyles.title}>{plate.name}</Text>
            <View style={styles.apples}>
              {Array.from({ length: plate.count }, (_, index) => (
                <VisualAsset key={index} emoji="🍎" size={35} />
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
  lionPlate: { borderColor: colors.orange, backgroundColor: colors.cream },
  apples: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignContent: "center",
    gap: space.xs,
    width: "100%",
    minHeight: 100,
  },
});
