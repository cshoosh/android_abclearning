import { Header, Screen } from "../../components/ui";
import { ActivityAccessGate } from "../activities/ActivityAccessGate";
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
  const { language } = useAppStore();
  return (
    <ActivityAccessGate route={`/${activity}`}>
      <Screen>
        <Header title={titles[activity]} />
        {activity === "sound-detective" ? (
          <SoundDetective key={language} language={language} />
        ) : activity === "sort-pattern" ? (
          <SortPattern key={language} language={language} />
        ) : (
          <MoreLessSame key={language} />
        )}
      </Screen>
    </ActivityAccessGate>
  );
}
