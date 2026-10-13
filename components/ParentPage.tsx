import React from 'react';
import { Redirect } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { Screen } from './ui';

export function ParentPage({ children }: { children: React.ReactNode }) {
  const allowed = useAppStore(state => state.parentUnlocked);

  if (!allowed) return <Redirect href="/parent-gate" />;

  return <Screen>{children}</Screen>;
}
