import { useEffect } from 'react';
import { activityAnalytics } from '../services/analytics';
import { basicMetrics } from '../services/metrics';
export function useMiniGameMetrics(title: string) {
  useEffect(() => { activityAnalytics.selectMiniGame(title); basicMetrics.miniGame(title); }, [title]);
}
