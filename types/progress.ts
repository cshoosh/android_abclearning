import type { AppLanguage } from '../localization';

export type ActivityCompletion = { activity: string; at: number; item?: string };

export type Progress = {
  analyticsEnabled: boolean;
  analyticsInvitationSeen: boolean;
  analyticsChoice: 'unseen' | 'accepted' | 'declined';
  onboarded: boolean; nickname: string; avatar: string; stars: number;
  viewedLetters: string[]; tracedLetters: string[]; activities: string[];
  activityHistory: ActivityCompletion[];
  dailyAdventureDate: string | null; dailyAdventureSteps: string[];
  stickers: string[]; premium: boolean; voice: boolean; music: boolean; effects: boolean;
  language: AppLanguage;
  premiumTrialStartedAt: number | null;
  premiumTrialLastSeenAt: number | null;
};
export const initialProgress: Progress = {
  analyticsEnabled: false, analyticsInvitationSeen: false, analyticsChoice: 'unseen', onboarded: false, nickname: '', avatar: '🦁', stars: 0, viewedLetters: [],
  tracedLetters: [], activities: [], activityHistory: [], dailyAdventureDate: null, dailyAdventureSteps: [], stickers: [], premium: false,
  voice: true, music: true, effects: true, language: 'en',
  premiumTrialStartedAt: null, premiumTrialLastSeenAt: null,
};
