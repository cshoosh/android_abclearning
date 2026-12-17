import { Pressable, View, useWindowDimensions } from "react-native";
import LottieView from "lottie-react-native";
import { Text } from "../../components/AppText";
import { BigButton, WrongAnswerMessage } from "../../components/ui";
import { speak } from "../../services/audio";
import { useAppStore } from "../../store/useAppStore";
import type { MiniGameId, MiniGameOption } from "../../domain/miniGames";
import { translateText } from "../../localization";
import { AnimalIllustration } from "../../components/AnimalIllustration";
import { VisualAsset } from "../../components/visualAssets";
import { ShapeIcon } from "../../components/ShapeIcon";

import { usePracticeGame } from "../../hooks/usePracticeGame";

const optionColors = ["#FFE1BA", "#C6EAF7", "#D9F2CE", "#E6D9FA"];
const balloonPopAnimation = require("../../assets/lottie/balloon-pop.json");
const bubblePopAnimation = require("../../assets/lottie/bubble-pop.json");

export function MiniGamePlay({ gameId, fullContent }: { gameId: MiniGameId; fullContent: boolean }) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const state = useAppStore();
  const {
    game,
    round,
    done,
    popping,
    poppingOptionId,
    message,
    answer,
    advance,
    finishAnimation,
  } = usePracticeGame(gameId, fullContent);

  function renderVisual() {
    if (round.visual.count) {
      return (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            maxWidth: 270,
          }}
        >
          {Array.from({ length: round.visual.count }, (_, index) => (
            <VisualAsset key={index} emoji="⭐" size={34} />
          ))}
        </View>
      );
    }
    return (
      <View
        style={{
          minHeight: 62,
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "row",
          gap: 8,
        }}
      >
        {game.id === "shape-hunt" ? (
          <ShapeIcon name={round.targetId} size={52} />
        ) : round.visual.name ? (
          <AnimalIllustration
            name={round.visual.name}
            emoji={round.visual.emoji ?? "🐾"}
            size={52}
          />
        ) : (
          round.visual.emoji && (
            <VisualAsset
              emoji={round.visual.emoji}
              size={game.id === "first-letter" ? 38 : 48}
            />
          )
        )}
        {round.visual.text && (
          <Text
            style={{
              fontSize: game.id === "first-letter" ? 26 : 46,
              fontWeight: "900",
              color: "#244968",
              textAlign: "center",
            }}
          >
            {round.visual.text}
          </Text>
        )}
      </View>
    );
  }

  function optionBackground(option: MiniGameOption, index: number) {
    if (
      game.id === "color-pop" ||
      game.id === "shape-hunt" ||
      game.id === "animal-match" ||
      game.id === "animal-puzzle"
    ) {
      return option.color ?? optionColors[index % optionColors.length];
    }
    return optionColors[index % optionColors.length];
  }

  function optionEmoji(option: MiniGameOption) {
    if (game.id === "balloon-pop") return "🎈";
    if (game.id === "letter-bubbles") return "🫧";
    if (game.id === "first-letter") return undefined;
    return option.emoji;
  }

  return (
    <>
      <View
        style={{
          width: "100%",
          minHeight: landscape ? Math.min(190, height * 0.48) : 0,
          flexDirection: landscape ? "row" : "column",
          alignItems: "stretch",
          justifyContent: "space-between",
          gap: landscape ? 12 : 8,
        }}
      >
        <View
          style={{
            width: landscape ? "32%" : "100%",
            minHeight: landscape ? Math.min(150, height * 0.42) : 112,
            padding: landscape ? 12 : 10,
            borderRadius: 27,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: game.color,
            gap: landscape ? 6 : 3,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "800",
              color: "#567082",
              textAlign: "center",
            }}
          >
            {round.prompt}
          </Text>
          {renderVisual()}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translateText(
              "Listen to the question",
              state.language,
            )}
            onPress={() => speak(round.prompt, true, state.language)}
            style={{ paddingHorizontal: 12, paddingVertical: 6 }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <VisualAsset emoji="🔊" size={22} />
              <Text style={{ fontSize: 17 }}>Listen</Text>
            </View>
          </Pressable>
        </View>

        <View
          style={{
            width: landscape ? "66%" : "100%",
            minHeight: landscape ? 0 : 178,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            alignContent: "stretch",
            gap: 8,
            marginTop: landscape ? 0 : 4,
          }}
        >
          {round.options.map((option, index) => (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityLabel={translateText(option.label, state.language)}
              accessibilityState={{ disabled: done || popping }}
              disabled={done || popping}
              onPress={() => answer(option)}
              style={({ pressed }) => ({
                width: "48%",
                flexGrow: 1,
                minHeight: landscape ? Math.min(78, height * 0.23) : 70,
                maxHeight: landscape ? Math.min(112, height * 0.31) : undefined,
                borderRadius: 24,
                padding: 8,
                backgroundColor: optionBackground(option, index),
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                opacity: pressed ? 0.82 : 1,
                borderWidth: done && option.id === round.answerId ? 3 : 0,
                borderColor: "#4C9561",
              })}
            >
              <View
                style={{
                  width: 82,
                  height: 70,
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {game.id === "first-letter" ? (
                  <Text
                    style={{
                      fontSize: 42,
                      lineHeight: 52,
                      fontWeight: "900",
                      color: "#19334D",
                      textAlign: "center",
                    }}
                  >
                    {option.label}
                  </Text>
                ) : (game.id === "balloon-pop" ||
                    game.id === "letter-bubbles") &&
                  popping &&
                  poppingOptionId === option.id ? (
                  <LottieView
                    key={`${game.id}-${round.targetId}`}
                    source={
                      game.id === "balloon-pop"
                        ? balloonPopAnimation
                        : bubblePopAnimation
                    }
                    autoPlay
                    loop={false}
                    onAnimationFinish={finishAnimation}
                    style={{ width: 70, height: 70 }}
                  />
                ) : game.id === "shape-hunt" ? (
                  <ShapeIcon name={option.name ?? option.label} size={50} />
                ) : (
                  optionEmoji(option) && (
                    <AnimalIllustration
                      name={option.name ?? ""}
                      emoji={optionEmoji(option)!}
                      size={50}
                    />
                  )
                )}
              </View>
              {game.id === "count-stars" && (
                <VisualAsset emoji="⭐" size={34} />
              )}
              {game.id !== "first-letter" && (
                <Text
                  style={{
                    fontSize: game.id === "count-stars" ? 28 : 19,
                    fontWeight: "900",
                    color: "#19334D",
                    textAlign: "center",
                  }}
                >
                  {option.label}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      <View
        style={{
          width: "100%",
          minHeight: done ? 108 : message ? 66 : 0,
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <WrongAnswerMessage message={message} />
        {done && (
          <BigButton label="Next" emoji="➡️" attention onPress={advance} />
        )}
      </View>
    </>
  );
}
