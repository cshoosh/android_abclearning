import { Redirect, useLocalSearchParams } from 'expo-router';
import { getFriend } from '../features/friends-playground/friends';
import { LaunchSplash } from '../components/LaunchSplash';
import { usePlaygroundMembership } from '../features/friends-playground/usePlaygroundMembership';
import LionGrove from '../features/lion-grove/LionGrove';

export default function HabitatRoute() {
  const params = useLocalSearchParams<{ friend?: string }>();
  const friend = getFriend(params.friend);
  const membership = usePlaygroundMembership();
  if (friend.requiresPremium) {
    if (membership === 'pending') return <LaunchSplash />;
    if (membership === 'free') return <Redirect href="/parent-gate?next=premium" />;
  }
  return <LionGrove key={friend.id} friend={friend} />;
}
