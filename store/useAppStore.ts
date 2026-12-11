import { basicMetrics } from '../services/metrics';
import { activityAnalytics } from '../services/analytics';
import { create } from 'zustand';
import { initialProgress, Progress, readProgress, writeProgress } from '../services/progress';
import { buildReward } from '../domain/rewards';
import { clearPlayProgress } from '../domain/progress';
import { normalizeAppLanguage } from '../localization';

type StickerRewardNotice = { id: number; name: string };
const PREMIUM_TRIAL_DURATION_MS = 3 * 24 * 60 * 60 * 1000;
type AppState = Progress & { setAnalyticsConsent: (enabled: boolean) => void; stickerReward: StickerRewardNotice | null; clearStickerReward: (id: number) => void; hydrated: boolean; parentUnlocked: boolean; purchaseStatusChecked: boolean; paidPremium: boolean; reviewerPremium: boolean; premiumTrialEndsAt: number | null; unlockParent: () => void; lockParent: () => void; setVerifiedPremium: (premium: boolean) => void; setReviewerPremium: (premium: boolean) => void; setPurchaseStatusChecked: () => void; refreshPremiumTrial: () => void; hydrate: (cutoffAt?: number) => Promise<void>; patch: (values: Partial<Progress>) => void; reward: (activity: string, letter?: string) => void; completeAdventureStep: (date: string, step: string) => boolean; reset: () => void };

function effectiveNow(progress: Progress, now: number): number {
  return Math.max(now, progress.premiumTrialLastSeenAt ?? 0);
}

function activeTrialEnd(progress: Progress, now: number): number | null {
  const startedAt = progress.premiumTrialStartedAt;
  if (startedAt === null) return null;
  const endsAt = startedAt + PREMIUM_TRIAL_DURATION_MS;
  return effectiveNow(progress, now) < endsAt ? endsAt : null;
}

export const useAppStore = create<AppState>((set,get) => ({
  ...initialProgress, stickerReward: null, hydrated: false, parentUnlocked:false, purchaseStatusChecked:false, paidPremium:false, reviewerPremium:false, premiumTrialEndsAt:null,
  clearStickerReward:id=>set(state=>state.stickerReward?.id===id?{stickerReward:null}:{}),
  unlockParent:()=>set({parentUnlocked:true}), lockParent:()=>set({parentUnlocked:false}),
  setVerifiedPremium:premium=>{
    const current=get();
    const now=effectiveNow(current,Date.now());
    const trialEndsAt=activeTrialEnd(current,now);
    const next={...current,premiumTrialLastSeenAt:current.premiumTrialStartedAt===null?current.premiumTrialLastSeenAt:now};
    const reviewerPremium=current.reviewerPremium;
    set({paidPremium:premium,premium:premium||reviewerPremium||trialEndsAt!==null,premiumTrialEndsAt:premium||reviewerPremium?null:trialEndsAt,purchaseStatusChecked:true,premiumTrialLastSeenAt:next.premiumTrialLastSeenAt});
    void writeProgress({...toProgress(next),premium:false}).catch(()=>undefined);
  },
  setReviewerPremium:premium=>{
    const current=get();
    const trialEndsAt=activeTrialEnd(current,effectiveNow(current,Date.now()));
    set({reviewerPremium:premium,premium:current.paidPremium||premium||trialEndsAt!==null,premiumTrialEndsAt:current.paidPremium||premium?null:trialEndsAt});
  },
  setPurchaseStatusChecked:()=>set({purchaseStatusChecked:true}),
  refreshPremiumTrial:()=>{
    const current=get();
    if(current.premiumTrialStartedAt===null)return;
    const now=effectiveNow(current,Date.now());
    const trialEndsAt=activeTrialEnd(current,now);
    set({premium:current.paidPremium||current.reviewerPremium||trialEndsAt!==null,premiumTrialEndsAt:current.paidPremium||current.reviewerPremium?null:trialEndsAt,premiumTrialLastSeenAt:now});
    void writeProgress({...toProgress({...current,premiumTrialLastSeenAt:now}),premium:false}).catch(()=>undefined);
  },
  hydrate: async (cutoffAt = 0) => {
    const value = await readProgress().catch(() => initialProgress);
    const now = Date.now();
    const trialStartedAt = value.premiumTrialStartedAt ?? (now < cutoffAt ? now : null);
    const progress = {
      ...value,
      premiumTrialStartedAt: trialStartedAt,
      premiumTrialLastSeenAt: trialStartedAt === null ? value.premiumTrialLastSeenAt : Math.max(now, value.premiumTrialLastSeenAt ?? 0),
    };
    const trialEndsAt = activeTrialEnd(progress, now);
    // Parent access is transient session state; persisted progress must not reset a gate just opened.
    set({ ...progress, parentUnlocked: get().parentUnlocked, language: normalizeAppLanguage(value.language), premium: trialEndsAt !== null, premiumTrialEndsAt: trialEndsAt, paidPremium: false, reviewerPremium: false, hydrated: true });
    void writeProgress({ ...progress, premium: false }).catch(() => undefined);
  },
  setAnalyticsConsent: enabled => {
    if (!get().parentUnlocked) return;
    get().patch({ analyticsEnabled: enabled, analyticsInvitationSeen: true, analyticsChoice: enabled ? 'accepted' : 'declined' });
    // Disable immediately rather than waiting for React effects after leaving this page.
    if (!enabled) void activityAnalytics.setEnabled(false);
  },
  patch: values => {
    if (values.analyticsEnabled !== undefined && !get().parentUnlocked) {
      const { analyticsEnabled: _consent, analyticsChoice: _choice, ...safe } = values;
      values = safe;
    }
    for (const setting of ['voice', 'music', 'effects', 'language'] as const) {
      const value = values[setting];
      if (value !== undefined && value !== get()[setting]) activityAnalytics.preference(setting, value);
    }
    const normalizedValues = values.language === undefined ? values : { ...values, language: normalizeAppLanguage(values.language) };
    const next = { ...get(), ...normalizedValues };
    set(normalizedValues);
    void writeProgress(toProgress(next)).catch(() => undefined);
  },
  completeAdventureStep: (date, step) => {
    const current = get();
    if (current.dailyAdventureDate !== date || current.dailyAdventureSteps.includes(step)) return false;
    const dailyAdventureSteps = [...current.dailyAdventureSteps, step];
    set({ dailyAdventureSteps });
    void writeProgress(toProgress({ ...current, dailyAdventureSteps })).catch(() => undefined);
    return true;
  },
  reward: (activity, letter) => {
    const current = get();
    activityAnalytics.complete(activity);
    basicMetrics.complete(activity);
    const next = {
      ...buildReward(current, activity, letter),
      activityHistory: [...current.activityHistory, { activity, at: Date.now(), ...(letter ? { item: letter } : {}) }].slice(-180),
    };
    activityAnalytics.reward('star');
    const sticker = next.stickers.find(name => !current.stickers.includes(name));
    if (sticker) activityAnalytics.reward('sticker');
    set({ ...next, stickerReward: sticker ? { id: Date.now(), name: sticker } : null });
    void writeProgress(next).catch(() => undefined);
  },
  reset: () => { const next = { ...get(), ...clearPlayProgress(get()), stickerReward: null, hydrated: true }; set(next); void writeProgress(toProgress(next)).catch(() => undefined); },
}));

function toProgress(state: AppState): Progress {
  const { setAnalyticsConsent: _setAnalyticsConsent, stickerReward: _stickerReward, clearStickerReward: _clearStickerReward, hydrated: _hydrated, parentUnlocked: _parentUnlocked, purchaseStatusChecked: _purchaseStatusChecked, paidPremium: _paidPremium, reviewerPremium: _reviewerPremium, premiumTrialEndsAt: _trialEndsAt, refreshPremiumTrial: _refreshTrial, unlockParent: _unlock, lockParent: _lock, setVerifiedPremium: _setPremium, setReviewerPremium: _setReviewerPremium, setPurchaseStatusChecked: _setChecked, hydrate: _hydrate, patch: _patch, reward: _reward, completeAdventureStep: _completeAdventureStep, reset: _reset, ...progress } = state;
  // Premium is store-verified and must never be restored from editable local storage.
  return { ...progress, premium: false };
}
