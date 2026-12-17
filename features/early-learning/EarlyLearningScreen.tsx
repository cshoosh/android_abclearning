import { Header, Screen } from "../../components/ui";
import { ContentPack } from "../activities/ContentPack";
import { LaunchSplash } from "../../components/LaunchSplash";
import { useAppStore } from "../../store/useAppStore";
import { SoundDetective } from "./SoundDetective";
import { SortPattern } from "./SortPattern";
import { MoreLessSame } from "./MoreLessSame";
import type { LearningActivityId } from "../../hooks/useLearningSession";

const titles: Record<LearningActivityId, string> = {
  "sound-detective": "Sound Detective",
  "sort-pattern": "Sort & Pattern",
  "more-less-same": "More, Less, Same",
};
export function EarlyLearningScreen({
  activity,
}: {
  activity: LearningActivityId;
}) {
  const { language, hydrated } = useAppStore();
  if (!hydrated) return <LaunchSplash />;
  return (
    <Screen>
      <Header title={titles[activity]} />
      {activity === "sound-detective" ? (
        <ContentPack family="sounds">{fullContent => <SoundDetective language={language} fullContent={fullContent} />}</ContentPack>
      ) : activity === "sort-pattern" ? (
        <SortPattern key={language} language={language} />
      ) : (
        <MoreLessSame key={language} />
      )}
    </Screen>
  );
}
