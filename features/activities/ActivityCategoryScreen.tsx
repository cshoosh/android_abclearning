import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ActivityTile, Header, Screen } from "../../components/ui";
import { Text } from "../../components/AppText";
import {
  getActivityCategory,
  getCategoryActivities,
} from "../../data/activityCatalog";
import { activityAnalytics } from "../../services/analytics";
import { colors, space } from "../../theme/tokens";

export default function ActivityCategoryScreen() {
  const { category: id } = useLocalSearchParams<{ category?: string }>();
  const category = getActivityCategory(id);
  if (!category) return <Redirect href="/play" />;
  return (
    <Screen>
      <Header title={category.title} />
      <Text style={styles.description}>{category.subtitle}</Text>
      <View style={styles.grid}>
        {getCategoryActivities(category.id).map((activity, index) => (
          <ActivityTile
            key={activity.id}
            index={index}
            activityId={activity.id}
            title={activity.title}
            subtitle={activity.subtitle}
            emoji={activity.emoji}
            color={activity.color}
            onPress={() => {
              activityAnalytics.selectActivity(activity.route, "home_grid");
              router.push(activity.route as never);
            }}
          />
        ))}
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  description: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: space.sm,
  },
  grid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
});
