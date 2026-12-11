// Only catalog IDs cross the analytics boundary. Never pass profiles, answers or URL parameters.
const activityRoutes: Record<string, string> = {
  '/': 'home', '/play': 'play', '/learn': 'learn', '/tracing': 'tracing',
  '/animals': 'animals', '/matching': 'matching', '/colors-shapes': 'colors_shapes',
  '/games': 'mini_games', '/stickers': 'stickers', '/counting': 'counting',
  '/animal-homes': 'animal_homes', '/memory': 'memory', '/find-letter': 'find_letter',
  '/adventure': 'daily_adventure', '/animal-band': 'animal_band',
  '/teach-lion': 'teach_lion', '/story-quest': 'story_quest', '/story-maker': 'story_maker',
  '/celebrate': 'celebrate',
};
const rewardActivities: Record<string, string> = {
  trace: 'tracing', match: 'matching', 'animal-homes': 'animal_homes',
  'memory-match': 'memory', 'daily-adventure': 'daily_adventure',
  'find-letter': 'find_letter', 'animal-band': 'animal_band',
  'teach-lion': 'teach_lion', 'story-quest': 'story_quest', 'count-and-feed': 'counting',
  'Balloon Pop': 'balloon_pop', 'Animal Match': 'animal_match', 'First Letter': 'first_letter',
  'Color Pop': 'color_pop', 'Shape Hunt': 'shape_hunt', 'Count the Stars': 'count_stars',
  'Animal Puzzle': 'animal_puzzle', 'Letter Bubbles': 'letter_bubbles',
};
const parentRoutes: Record<string, string> = {
  '/parent-gate': 'parent_gate', '/parent': 'parent_home', '/parent-premium': 'parent_premium',
  '/parent-settings': 'parent_settings', '/parent-progress': 'parent_progress',
  '/parent-privacy': 'parent_privacy', '/privacy-policy': 'privacy_policy',
};
const lookup = (catalog: Record<string, string>, key: string) => Object.prototype.hasOwnProperty.call(catalog, key) ? catalog[key] : undefined;
const actions = ['retry', 'trace_clear', 'trace_next', 'case_change', 'hint', 'replay', 'story_start', 'story_path', 'story_ending', 'groove_generate', 'groove_play', 'groove_stop', 'confetti', 'video_open', 'sticker_open'] as const;
export type ActivityAction = typeof actions[number];
export type PurchaseStage = 'offer_loaded' | 'offer_unavailable' | 'offer_error' | 'start' | 'success' | 'pending' | 'cancelled' | 'error' | 'restore_start' | 'restore_success' | 'restore_empty' | 'restore_error';
const purchaseStages: readonly PurchaseStage[] = ['offer_loaded', 'offer_unavailable', 'offer_error', 'start', 'success', 'pending', 'cancelled', 'error', 'restore_start', 'restore_success', 'restore_empty', 'restore_error'];
export type AnalyticsEvent = 'activity_open' | 'activity_resume' | 'activity_engagement' | 'activity_exit' | 'round_complete' | 'activity_interaction' | 'mini_game_open' | 'activity_select' | 'content_locked' | 'parent_screen_open' | 'parent_gate_action' | 'purchase_flow' | 'preference_change' | 'reward_earned' | 'activity_action' | 'activity_retry' | 'resource_load';
export type AnalyticsContext = { language?: 'en' | 'ur' | 'ko' | 'ar'; access_tier?: 'free' | 'trial' | 'premium' };
export type AnalyticsParameters = AnalyticsContext & {
  activity_id: string; duration_seconds?: number; completion_count?: number; retry_count?: number;
  interaction_count?: number; exit_reason?: 'navigate' | 'background'; outcome?: 'completed' | 'no_completion';
  source?: 'home_grid' | 'featured' | 'premium_banner'; source_activity?: string;
  action?: string; setting?: 'voice' | 'music' | 'effects' | 'language'; setting_value?: string | number;
  reward_type?: 'star' | 'sticker'; resource?: 'story_media'; status?: 'ready' | 'fallback';
};
export interface AnalyticsProvider {
  configure: (enabled: boolean) => Promise<void>;
  log: (event: AnalyticsEvent, parameters: AnalyticsParameters) => Promise<void>;
}

export function createActivityAnalytics(provider: AnalyticsProvider, now = Date.now) {
  let enabled = false;
  let desired = false;
  let revision = 0;
  let queue = Promise.resolve();
  let current: { id: string; startedAt: number; checkpointAt: number; completions: number; retries: number; interactions: number } | null = null;
  let route = '';
  let miniGame: string | null = null;
  let foreground = true;
  let context: AnalyticsContext = {};
  let lockOrigin: { id: string; at: number } | null = null;
  const origin = () => lockOrigin && now() - lockOrigin.at < 10 * 60_000 ? { source_activity: lockOrigin.id } : {};
  let lastAction: { id: string; action: string; at: number } | null = null;
  const send = (event: AnalyticsEvent, parameters: AnalyticsParameters) => {
    if (!enabled) return;
    const version = revision;
    const payload = { ...context, ...parameters };
    queue = queue.then(async () => {
      if (enabled && version === revision) await provider.log(event, payload);
    }).catch(() => undefined);
  };
  const checkpoint = () => {
    if (!current) return;
    const seconds = Math.max(0, Math.floor((now() - current.checkpointAt) / 1000));
    if (seconds > 0) {
      send('activity_engagement', { activity_id: current.id, duration_seconds: Math.min(seconds, 3600) });
      current.checkpointAt += seconds * 1000;
    }
  };
  const end = (reason: 'navigate' | 'background') => {
    if (!current) return;
    checkpoint();
    send('activity_exit', {
      activity_id: current.id, duration_seconds: Math.min(3600, Math.max(0, Math.floor((now() - current.startedAt) / 1000))),
      completion_count: current.completions, retry_count: current.retries, interaction_count: current.interactions,
      exit_reason: reason, outcome: current.completions ? 'completed' : 'no_completion',
    });
    current = null;
    lastAction = null;
  };
  const start = (open: boolean) => {
    const id = lookup(activityRoutes, route) ?? lookup(parentRoutes, route);
    if (!enabled || !foreground || !id) return;
    current = { id, startedAt: now(), checkpointAt: now(), completions: 0, retries: 0, interactions: 0 };
    send(lookup(parentRoutes, route) ? 'parent_screen_open' : open ? 'activity_open' : 'activity_resume', { activity_id: id, ...(lookup(parentRoutes, route) ? origin() : {}) });
    if (open && id === 'mini_games' && miniGame) send('mini_game_open', { activity_id: miniGame });
  };
  const currentLearningId = () => current && lookup(activityRoutes, route) ? (current.id === 'mini_games' ? miniGame ?? current.id : current.id) : null;
  return {
    setContext(value: AnalyticsContext) {
      // Explicit projection prevents accidentally forwarding a full store/profile.
      context = {
        ...(['en', 'ur', 'ko', 'ar'].includes(value.language ?? '') ? { language: value.language } : {}),
        ...(['free', 'trial', 'premium'].includes(value.access_tier ?? '') ? { access_tier: value.access_tier } : {}),
      };
    },
    setEnabled(value: boolean) {
      desired = value;
      enabled = false;
      current = null;
      lastAction = null;
      lockOrigin = null;
      const version = ++revision;
      queue = queue.then(async () => {
        if (version !== revision) return;
        try {
          await provider.configure(value);
          if (version === revision && desired === value) { enabled = value; start(true); }
        } catch { enabled = false; }
      });
      return queue;
    },
    navigate(path: string) {
      if (path === route) return;
      end('navigate'); route = path;
      if (path !== '/games') miniGame = null;
      start(true);
    },
    setForeground(active: boolean) {
      if (foreground === active) return;
      end('background'); foreground = active;
      if (active) start(false);
    },
    checkpoint,
    selectMiniGame(title: string) {
      // Only the eight game titles are accepted, not arbitrary reward IDs.
      const id = title.includes(' ') ? lookup(rewardActivities, title) : undefined;
      if (id === miniGame) return;
      miniGame = id ?? null;
      if (current?.id === 'mini_games' && id) send('mini_game_open', { activity_id: id });
    },
    complete(activity: string) {
      const id = lookup(rewardActivities, activity);
      if (!foreground || !current || !id) return;
      if (id !== current.id && current.id !== 'mini_games' && !(id === 'story_quest' && current.id === 'story_maker')) return;
      current.completions += 1;
      current.interactions += 1;
      send('round_complete', { activity_id: current.id === 'story_maker' ? current.id : id });
    },
    interact(activity: 'learn' | 'animals' | 'colors_shapes' | 'story_maker' | 'stickers' | 'celebrate' | 'animal_band') {
      if (foreground && current?.id === activity) {
        current.interactions += 1;
        send('activity_interaction', { activity_id: activity });
      }
    },
    selectActivity(path: string, source: 'home_grid' | 'featured') {
      const id = lookup(activityRoutes, path);
      if (!foreground || !id || !['home_grid', 'featured'].includes(source)) return;
      if (current) current.interactions += 1;
      send('activity_select', { activity_id: id, source });
    },
    locked() {
      if (foreground && current) {
        current.interactions += 1;
        lockOrigin = { id: currentLearningId() ?? current.id, at: now() };
        send('content_locked', { activity_id: lockOrigin.id });
      }
    },
    action(action: ActivityAction) {
      const id = currentLearningId();
      if (!foreground || !current || !id || !actions.includes(action)) return;
      // Collapse accidental rapid repeated taps; never record gesture points or answer text.
      if (lastAction?.id === id && lastAction.action === action && now() - lastAction.at < 400) return;
      lastAction = { id, action, at: now() };
      if (action === 'retry') current.retries += 1;
      current.interactions += 1;
      send(action === 'retry' ? 'activity_retry' : 'activity_action', { activity_id: id, action });
    },
    gate(action: 'hold_start' | 'hold_cancel' | 'unlocked') {
      if (foreground && current?.id === 'parent_gate' && ['hold_start', 'hold_cancel', 'unlocked'].includes(action)) send('parent_gate_action', { activity_id: 'parent_gate', action, ...origin() });
    },
    purchase(action: PurchaseStage) {
      if (purchaseStages.includes(action)) send('purchase_flow', { activity_id: 'parent_premium', action, ...origin() });
    },
    preference(setting: 'voice' | 'music' | 'effects' | 'language', value: boolean | string) {
      if (!foreground) return;
      if (setting === 'language' && ['en', 'ur', 'ko', 'ar'].includes(String(value))) send('preference_change', { activity_id: current?.id ?? 'app', setting, setting_value: String(value) });
      else if (['voice', 'music', 'effects'].includes(setting) && typeof value === 'boolean') send('preference_change', { activity_id: current?.id ?? 'app', setting, setting_value: value ? 1 : 0 });
    },
    reward(type: 'star' | 'sticker') {
      const id = currentLearningId();
      if (foreground && id && ['star', 'sticker'].includes(type)) send('reward_earned', { activity_id: id, reward_type: type });
    },
    resource(status: 'ready' | 'fallback', durationMs: number) {
      if (foreground && ['story_quest', 'story_maker'].includes(current?.id ?? '') && ['ready', 'fallback'].includes(status) && Number.isFinite(durationMs)) send('resource_load', { activity_id: current!.id, resource: 'story_media', status, duration_seconds: Math.min(3600, Math.max(0, Math.floor(durationMs / 1000))) });
    },
    flush: () => queue,
  };
}
