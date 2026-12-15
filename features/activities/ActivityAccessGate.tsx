import type { PropsWithChildren } from 'react';
import { Redirect } from 'expo-router';
import { LaunchSplash } from '../../components/LaunchSplash';
import { getActivityAccess } from '../../domain/activityAccess';
import { useAppStore } from '../../store/useAppStore';

export function ActivityAccessGate({ route, children }: PropsWithChildren<{ route: string }>) {
  const state = useAppStore();
  const access = getActivityAccess(route, state);
  if (access === 'loading') return <LaunchSplash />;
  if (access === 'locked') return <Redirect href="/parent-gate?next=premium" />;
  return children;
}
