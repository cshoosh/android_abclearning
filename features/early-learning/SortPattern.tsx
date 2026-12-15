import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../components/AppText";
import { Pill } from "../../components/ui";
import {
  LearningChoice,
  LearningFeedback,
  LearningPanel,
  SessionProgress,
  TokenPicture,
  learningStyles,
} from "../../components/learning/LearningUI";
import {
  pieceCountMessage,
  tokenId,
  tokenLabel,
} from "../../domain/earlyLearning";
import { usePatterns, useSorting } from "../../hooks/useEarlyLearning";
import { translateText, type AppLanguage } from "../../localization";
import { colors, radius, space } from "../../theme/tokens";

export function SortPattern({ language }: { language: AppLanguage }) {
  const [mode, setMode] = useState<"sort" | "pattern">("sort");
  return (
    <>
      <View style={styles.tabs}>
        <Pill
          label="Sort"
          active={mode === "sort"}
          onPress={() => setMode("sort")}
        />
        <Pill
          label="Patterns"
          active={mode === "pattern"}
          onPress={() => setMode("pattern")}
        />
      </View>
      {mode === "sort" ? (
        <Sorting key={`sort-${language}`} />
      ) : (
        <Patterns key={`pattern-${language}`} />
      )}
    </>
  );
}
function Sorting() {
  const game = useSorting();
  const piece = game.round.pieces[game.pieceIndex];
  return (
    <>
      <SessionProgress index={game.index} language={game.language} />
      <LearningPanel accent="#E5DDF9">
        <Text style={learningStyles.title}>
          {game.round.dimension === "color" ? "Sort by color" : "Sort by shape"}
        </Text>
        <View
          accessible
          accessibilityLabel={translateText(tokenLabel(piece), game.language)}
          style={styles.piece}
        >
          <TokenPicture token={piece} size={76} />
        </View>
        <Text style={learningStyles.caption}>
          Tap the basket for this piece.
        </Text>
        <Text style={learningStyles.progress}>
          {translateText(
            `${game.answered ? game.round.pieces.length : game.pieceIndex} of ${game.round.pieces.length} sorted`,
            game.language,
          )}
        </Text>
      </LearningPanel>
      <View style={learningStyles.grid}>
        {game.round.bins.map((bin) => (
          <View key={bin.id} style={learningStyles.cell}>
            <LearningChoice
              label={`Put the piece in ${bin.label}`}
              language={game.language}
              disabled={game.answered}
              onPress={() => game.choose(bin.id)}
            >
              <TokenPicture token={bin.token} size={52} />
              <Text style={learningStyles.caption}>{bin.label}</Text>
              <Text style={learningStyles.progress}>
                {translateText(
                  pieceCountMessage(game.counts[bin.id] ?? 0),
                  game.language,
                )}
              </Text>
            </LearningChoice>
          </View>
        ))}
      </View>
      <LearningFeedback {...game} success="Everything is in its place!" />
      <Text style={learningStyles.tip}>
        Grown-up tip: sort real toys by color or shape together.
      </Text>
    </>
  );
}
function Patterns() {
  const game = usePatterns();
  return (
    <>
      <SessionProgress index={game.index} language={game.language} />
      <LearningPanel accent="#DDF1EE">
        <Text style={learningStyles.title}>{game.prompt}</Text>
        <View style={styles.sequence}>
          {game.round.sequence.map((token, index) => (
            <View
              key={index}
              accessible
              accessibilityLabel={translateText(
                `Pattern step ${index + 1}: ${translateText(tokenLabel(token), game.language)}`,
                game.language,
              )}
            >
              <TokenPicture token={token} size={34} />
            </View>
          ))}
          <View
            accessible
            accessibilityLabel={translateText(
              "Next in the pattern",
              game.language,
            )}
            style={styles.missing}
          >
            <Text style={learningStyles.title}>?</Text>
          </View>
        </View>
        <Text style={learningStyles.caption}>
          Look at the repeating pieces. Choose the next one.
        </Text>
      </LearningPanel>
      <View style={learningStyles.grid}>
        {game.round.options.map((token) => (
          <View key={tokenId(token)} style={learningStyles.cell}>
            <LearningChoice
              label={tokenLabel(token)}
              language={game.language}
              disabled={game.answered}
              selected={game.answered && tokenId(token) === game.round.answerId}
              onPress={() => game.choose(tokenId(token))}
            >
              <TokenPicture token={token} size={60} />
              <Text style={learningStyles.caption}>{tokenLabel(token)}</Text>
            </LearningChoice>
          </View>
        ))}
      </View>
      <LearningFeedback {...game} success="You found the pattern!" />
      <Text style={learningStyles.tip}>
        Grown-up tip: make a clap, tap, clap, tap pattern together.
      </Text>
    </>
  );
}
const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: space.sm,
  },
  piece: {
    width: 100,
    height: 100,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  sequence: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: space.xs,
  },
  missing: {
    width: 34,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.navy,
    borderRadius: radius.md,
  },
});
