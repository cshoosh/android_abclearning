import { View } from "react-native";
import { Text } from "../../components/AppText";
import { BigButton } from "../../components/ui";
import { VisualAsset } from "../../components/visualAssets";
import {
  LearningChoice,
  LearningListenButton,
  LearningFeedback,
  LearningPanel,
  SessionProgress,
  learningStyles,
} from "../../components/learning/LearningUI";
import { useSoundDetective } from "../../hooks/useEarlyLearning";
import type { AppLanguage } from "../../localization";
import { colors } from "../../theme/tokens";

export function SoundDetective({ language, fullContent }: { language: AppLanguage; fullContent: boolean }) {
  const game = useSoundDetective(language, fullContent);
  return (
    <>
      <SessionProgress index={game.index} language={language} />
      <LearningPanel accent="#FFF1C7">
        <Text style={learningStyles.title}>Find the same starting sound</Text>
        <VisualAsset emoji={game.round.cue.emoji} size={82} />
        <Text style={learningStyles.title}>{game.round.cue.label}</Text>
        <BigButton
          small
          label="Hear the clue"
          emoji="🔊"
          color={colors.white}
          onPress={() => game.listen(game.round.cue.label)}
        />
        <Text style={learningStyles.caption}>{game.prompt}</Text>
      </LearningPanel>
      <View style={learningStyles.grid}>
        {game.round.options.map((word) => (
          <View key={word.id} style={learningStyles.cell}>
            <LearningChoice
              label={word.label}
              language={language}
              selected={game.answered && word.id === game.round.answerId}
              disabled={game.answered}
              onPress={() => game.choose(word.id)}
            >
              <VisualAsset emoji={word.emoji} size={60} />
              <Text style={learningStyles.caption}>{word.label}</Text>
            </LearningChoice>
            <LearningListenButton
              label={`Hear picture name: ${word.label}`}
              language={language}
              onPress={() => game.listen(word.label)}
            />
          </View>
        ))}
      </View>
      <LearningFeedback {...game} success="You found the matching sound!" />
      <Text style={learningStyles.tip}>
        No sound? Ask a grown-up to say the picture names.
      </Text>
      <Text style={learningStyles.tip}>
        Grown-up tip: find two things at home that start with the same sound.
      </Text>
    </>
  );
}
