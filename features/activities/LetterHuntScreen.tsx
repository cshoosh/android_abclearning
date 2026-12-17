import { ContentPack } from "./ContentPack";
import { Text } from "../../components/AppText";
import React from "react";
import { useLetterHunt } from "../../hooks/useLetterHunt";
import { Pressable, View, useWindowDimensions } from "react-native";
import {
  Header,
  Screen,
  BigButton,
  WrongAnswerMessage,
} from "../../components/ui";
import { translateText } from "../../localization";
import { speak } from "../../services/audio";
import { colors } from "../../theme/tokens";
import Animated, {
  BounceIn,
  FadeInUp,
  LinearTransition,
} from "react-native-reanimated";
import { VisualAsset } from "../../components/visualAssets";

function LetterHuntGame({ fullContent }: { fullContent: boolean }) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const {
    state,
    target,
    options,
    prompt,
    celebrating,
    message,
    answer,
    advance,
  } = useLetterHunt(fullContent);
  return (
    <>
      <View
        style={{
          width: "100%",
          flexDirection: landscape ? "row" : "column",
          justifyContent: "space-between",
          alignItems: "stretch",
          gap: 14,
        }}
      >
        <View
          style={{
            width: landscape ? "31%" : "100%",
            padding: landscape ? 14 : 24,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 30,
            backgroundColor: "#DDF4FF",
            gap: 9,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "800", color: "#496D81" }}>
            {translateText("Can you find...", state.language)}
          </Text>
          <Text
            style={{
              fontSize: landscape ? 62 : 78,
              fontWeight: "900",
              color: "#224B69",
            }}
          >
            {target.upper}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={prompt}
            onPress={() => speak(prompt, true, state.language)}
            style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            <VisualAsset emoji="🔊" size={28} />
            <Text style={{ fontSize: 18 }}>
              {translateText("Listen again", state.language)}
            </Text>
          </Pressable>
        </View>
        <View
          style={{
            width: landscape ? "67%" : "100%",
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: 14,
            marginTop: landscape ? 0 : 14,
          }}
        >
          {options.map((option, index) => (
            <Animated.View
              key={`${option.upper}-${index}`}
              entering={FadeInUp.delay(index * 45).duration(220)}
              layout={LinearTransition.duration(180)}
              style={{ width: "43%" }}
            >
              <Pressable
                accessibilityRole="button"
                disabled={celebrating}
                accessibilityLabel={translateText(
                  `Letter ${option.upper}`,
                  state.language,
                )}
                onPress={() => answer(option)}
                style={{
                  width: "100%",
                  height: landscape ? Math.min(132, height * 0.31) : 135,
                  borderRadius: 26,
                  backgroundColor:
                    celebrating && option.upper === target.upper
                      ? colors.green
                      : "#FFF0C5",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: landscape ? 48 : 62,
                    fontWeight: "900",
                    color: "#234D66",
                  }}
                >
                  {option.upper}
                </Text>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </View>
      <WrongAnswerMessage message={message} />
      {celebrating && (
        <Animated.View
          entering={BounceIn.duration(280)}
          style={{ alignItems: "center", gap: 12 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={{ fontSize: 23, fontWeight: "900", color: "#478C5E" }}>
              You found it!
            </Text>
            <VisualAsset emoji="⭐" size={26} />
            <VisualAsset emoji="🎉" size={26} />
          </View>
          <BigButton
            label={translateText("Next", state.language)}
            emoji="➡️"
            attention
            onPress={advance}
          />
        </Animated.View>
      )}
    </>
  );
}

export function LetterHuntScreen() {
  return <Screen><Header title="Letter Hunt" /><ContentPack family="letters">{fullContent => <LetterHuntGame fullContent={fullContent} />}</ContentPack></Screen>;
}
