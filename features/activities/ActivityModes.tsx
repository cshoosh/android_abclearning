import { View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Pill } from "../../components/ui";
import { space } from "../../theme/tokens";

const modeGroups = {
  colors: [
    { title: "Explore", route: "/colors-shapes" },
    { title: "Color Pop", route: "/color-pop" },
    { title: "Shape Hunt", route: "/shape-hunt" },
  ],
  numbers: [
    { title: "Count & Feed", route: "/counting" },
    { title: "Count the Stars", route: "/count-stars" },
  ],
  lion: [
    { title: "Teach the Lion!", route: "/teach-lion" },
    { title: "First Letter", route: "/first-letter" },
  ],
} as const;
export type ActivityModeGroup = keyof typeof modeGroups;

export function ActivityModes({
  group,
  route,
}: {
  group: ActivityModeGroup;
  route: string;
}) {
  return (
    <View style={styles.modes}>
      {modeGroups[group].map((mode) => (
        <Pill
          key={mode.route}
          label={mode.title}
          active={mode.route === route}
          onPress={
            mode.route === route
              ? undefined
              : () => router.replace(mode.route as never)
          }
        />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  modes: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: space.xs,
  },
});
