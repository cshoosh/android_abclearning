import { Header, Screen } from "../../components/ui";
import { LaunchSplash } from "../../components/LaunchSplash";
import { miniGamePackFamily, type MiniGameId } from "../../domain/miniGames";
import { useAppStore } from "../../store/useAppStore";
import { ActivityModes, type ActivityModeGroup } from "./ActivityModes";
import { ContentPack } from "./ContentPack";
import { MiniGamePlay } from "./MiniGamePlay";

type Props = {
  gameId: MiniGameId;
  title: string;
  group?: ActivityModeGroup;
  route: string;
};
export function PracticeScreen({ gameId, title, group, route }: Props) {
  const { hydrated } = useAppStore();
  if (!hydrated) return <LaunchSplash />;
  return (
    <Screen>
      <Header title={title} />
      {group && <ActivityModes group={group} route={route} />}
      <ContentPack family={miniGamePackFamily(gameId)}>
        {(fullContent) => <MiniGamePlay gameId={gameId} fullContent={fullContent} />}
      </ContentPack>
    </Screen>
  );
}
