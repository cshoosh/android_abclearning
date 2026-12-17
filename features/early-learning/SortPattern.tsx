import { SortingBasket } from "../../components/learning/SortingBasket";
import { ContentPack } from "../activities/ContentPack";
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
        <ContentPack key={`sort-${language}`} family="sorting">{fullContent => <Sorting fullContent={fullContent} />}</ContentPack>
      ) : (
        <ContentPack key={`pattern-${language}`} family="patterns">{fullContent => <Patterns fullContent={fullContent} />}</ContentPack>
      )}
    </>
  );
}
function Sorting({ fullContent }: { fullContent: boolean }) {
  const game = useSorting(fullContent);
  const piece = game.round.pieces[game.pieceIndex];
  return (
    <>
      <SessionProgress index={game.index} language={game.language} />
      <LearningPanel accent="#E5DDF9">
        <Text style={learningStyles.title}>
          {game.round.dimension === "color" ? "Match the color" : "Match the shape"}
        </Text>
        <View
          accessible
          accessibilityLabel={translateText(tokenLabel(piece), game.language)}
          style={[styles.piece, (game.placing !== null || game.answered) && styles.placedPiece]}
        >
          <TokenPicture token={piece} size={76} />
        </View>
        <Text style={learningStyles.caption}>
          {game.round.dimension === "color" ? "Tap the basket with the same color." : "Tap the basket with the same shape."}
        </Text>
        <Text style={learningStyles.progress}>
          {translateText(
            `${game.answered ? game.round.pieces.length : game.pieceIndex} of ${game.round.pieces.length} sorted`,
            game.language,
          )}
        </Text>
      </LearningPanel>
      <View style={styles.baskets}>
        {game.round.bins.map((bin) => (
          <SortingBasket key={bin.id} bin={bin} language={game.language}
            pieces={game.sortedPieces.filter(piece => piece[game.round.dimension] === bin.id)}
            selected={game.placing === bin.id} disabled={game.answered || game.placing !== null}
            onPress={() => game.choose(bin.id)} />
        ))}
      </View>
      <LearningFeedback {...game} success="Everything is in its place!" />
      <Text style={learningStyles.tip}>
        Grown-up tip: sort real toys by color or shape together.
      </Text>
    </>
  );
}
function Patterns({ fullContent }: { fullContent: boolean }) {
  const game = usePatterns(fullContent);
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
  baskets: { width: '100%', maxWidth: 800, flexDirection: 'row', gap: space.xs, alignItems: 'stretch' },
  placedPiece: { opacity: 0.2 },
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
