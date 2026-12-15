import { Redirect, useLocalSearchParams } from "expo-router";
import { getLegacyGameRoute } from "../data/activityCatalog";

export default function GamesRedirect() {
  const { game } = useLocalSearchParams<{ game?: string }>();
  return <Redirect href={getLegacyGameRoute(game) as never} />;
}
