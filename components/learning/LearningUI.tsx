import type { PropsWithChildren } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Polygon, Rect } from "react-native-svg";
import { Text } from "../AppText";
import { VisualAsset } from "../visualAssets";
import { BigButton, WrongAnswerMessage } from "../ui";
import { colors, radius, space } from "../../theme/tokens";
import { translateText, type AppLanguage } from "../../localization";
import type { LearningToken } from "../../domain/earlyLearning";

export function TokenPicture({
  token,
  size = 56,
}: {
  token: LearningToken;
  size?: number;
}) {
  const fill = {
    red: colors.coral,
    blue: colors.skyDeep,
    yellow: colors.yellow,
  }[token.color];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessible={false}>
      {token.shape === "circle" ? (
        <Circle
          cx={32}
          cy={32}
          r={25}
          fill={fill}
          stroke={colors.ink}
          strokeWidth={2}
        />
      ) : token.shape === "square" ? (
        <Rect
          x={8}
          y={8}
          width={48}
          height={48}
          rx={7}
          fill={fill}
          stroke={colors.ink}
          strokeWidth={2}
        />
      ) : (
        <Polygon
          points="32,6 59,56 5,56"
          fill={fill}
          stroke={colors.ink}
          strokeWidth={2}
        />
      )}
    </Svg>
  );
}
export function LearningPanel({
  children,
  accent = colors.sky,
}: PropsWithChildren<{ accent?: string }>) {
  return (
    <View style={[learningStyles.panel, { backgroundColor: accent }]}>
      {children}
    </View>
  );
}
export function LearningChoice({
  children,
  label,
  language,
  onPress,
  selected = false,
  disabled = false,
}: PropsWithChildren<{
  label: string;
  language: AppLanguage;
  onPress(): void;
  selected?: boolean;
  disabled?: boolean;
}>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translateText(label, language)}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        learningStyles.choice,
        selected && learningStyles.correct,
        pressed && learningStyles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}
export function LearningListenButton({
  label,
  language,
  onPress,
}: {
  label: string;
  language: AppLanguage;
  onPress(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translateText(label, language)}
      onPress={onPress}
      style={learningStyles.listen}
    >
      <View style={learningStyles.listenPill}>
        <VisualAsset emoji="🔊" size={16} />
        <Text style={learningStyles.listenText}>Listen</Text>
      </View>
    </Pressable>
  );
}
export function SessionProgress({
  index,
  language,
}: {
  index: number;
  language: AppLanguage;
}) {
  return (
    <Text accessibilityRole="header" style={learningStyles.progress}>
      {translateText(`Round ${index + 1} of 3`, language)}
    </Text>
  );
}
export function LearningFeedback({
  answered,
  finished,
  message,
  success,
  next,
}: {
  answered: boolean;
  finished: boolean;
  message: string;
  success: string;
  next(): void;
}) {
  return (
    <View style={learningStyles.feedback}>
      {!answered && <WrongAnswerMessage message={message} />}
      {answered && (
        <>
          <Text accessibilityLiveRegion="polite" style={learningStyles.success}>
            {success}
          </Text>
          {finished && (
            <Text style={learningStyles.caption}>
              You earned a star! Try another little adventure.
            </Text>
          )}
          <BigButton
            label={finished ? "Play again" : "Next"}
            emoji={finished ? "🔁" : "➡️"}
            onPress={next}
          />
        </>
      )}
    </View>
  );
}
export const learningStyles = StyleSheet.create({
  listen: {
    alignSelf: "center",
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  listenPill: {
    minHeight: 32,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.sky,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  listenText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800",
    flexShrink: 1,
  },
  panel: {
    width: "100%",
    maxWidth: 800,
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.lg,
  },
  title: {
    color: colors.ink,
    fontSize: 21,
    lineHeight: 28,
    fontWeight: "900",
    textAlign: "center",
  },
  caption: {
    color: colors.navy,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "700",
    textAlign: "center",
  },
  progress: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.muted,
    textAlign: "center",
  },
  choice: {
    minHeight: 96,
    width: "100%",
    padding: space.sm,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    gap: space.xs,
  },
  correct: { backgroundColor: "#DDF4E4", borderColor: "#378653" },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  grid: {
    width: "100%",
    maxWidth: 800,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: space.sm,
  },
  cell: { flexGrow: 1, flexBasis: "29%", maxWidth: 250, minWidth: 85 },
  feedback: {
    width: "100%",
    maxWidth: 800,
    alignItems: "center",
    gap: space.sm,
  },
  success: {
    color: "#286A42",
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "900",
    textAlign: "center",
  },
  tip: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
    color: colors.muted,
    textAlign: "center",
    maxWidth: 700,
  },
});
