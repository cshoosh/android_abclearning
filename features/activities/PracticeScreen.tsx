import { Redirect } from "expo-router";
import { Header, Screen } from "../../components/ui";
import { LaunchSplash } from "../../components/LaunchSplash";
import { canAccessMiniGame } from "../../domain/access";
import { miniGames, type MiniGameId } from "../../domain/miniGames";
import { useAppStore } from "../../store/useAppStore";
import { ActivityModes, type ActivityModeGroup } from "./ActivityModes";
import { MiniGamePlay } from "./MiniGamePlay";

type Props = {
  gameId: MiniGameId;
  title: string;
  group?: ActivityModeGroup;
  route: string;
};
export function PracticeScreen({ gameId, title, group, route }: Props) {
  const { hydrated, premium, purchaseStatusChecked, language } = useAppStore();
  const index = miniGames.findIndex((game) => game.id === gameId);
  const requiresPremium = !canAccessMiniGame(index, false);
  if (!hydrated || (requiresPremium && !purchaseStatusChecked && !premium))
    return <LaunchSplash />;
  if (!canAccessMiniGame(index, premium))
    return <Redirect href="/parent-gate?next=premium" />;
  return (
    <Screen>
      <Header title={title} />
      {group && <ActivityModes group={group} route={route} />}
      <MiniGamePlay key={`${gameId}-${language}`} gameId={gameId} />
    </Screen>
  );
}
