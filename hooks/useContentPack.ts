import { useState } from 'react';
import { router } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { activityAnalytics } from '../services/analytics';

export function useContentPack() {
  const { hydrated, premium, purchaseStatusChecked, language } = useAppStore();
  const [selection, setSelection] = useState<'starter' | 'full' | null>(null);
  const fullContent = premium && selection !== 'starter';
  const restoring = !premium && !purchaseStatusChecked;
  function selectFull() {
    if (restoring) return;
    if (premium) setSelection('full');
    else {
      activityAnalytics.locked();
      router.push('/parent-gate?next=premium');
    }
  }
  return { hydrated, premium, language, fullContent, restoring, selectFull, selectStarter: () => setSelection('starter') };
}
