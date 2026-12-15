import { createActivityAnalytics, AnalyticsProvider } from './activityAnalytics';

function setup() {
  let time = 1000;
  const provider: AnalyticsProvider = { configure: jest.fn().mockResolvedValue(undefined), log: jest.fn().mockResolvedValue(undefined) };
  const analytics = createActivityAnalytics(provider, () => time);
  return { analytics, provider, advance: (ms: number) => { time += ms; } };
}

it('does not log before parental opt-in or replay earlier activity', async () => {
  const { analytics, provider, advance } = setup();
  analytics.navigate('/learn'); advance(5000); analytics.complete('trace');
  await analytics.flush(); expect(provider.log).not.toHaveBeenCalled();
  await analytics.setEnabled(true); await analytics.flush();
  expect(provider.log).toHaveBeenCalledTimes(1);
  expect(provider.log).toHaveBeenCalledWith('activity_open', { activity_id: 'learn' });
});

it('counts foreground time and ignores duplicate navigation and private paths', async () => {
  const { analytics, provider, advance } = setup();
  analytics.navigate('/tracing'); await analytics.setEnabled(true);
  advance(5000); analytics.navigate('/tracing'); analytics.complete('trace');
  analytics.setForeground(false); advance(60000); analytics.setForeground(true);
  advance(3000); analytics.navigate('/parent-privacy?name=private'); await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('round_complete', { activity_id: 'tracing' });
  expect(provider.log).toHaveBeenCalledWith('activity_engagement', { activity_id: 'tracing', duration_seconds: 5 });
  expect(provider.log).toHaveBeenCalledWith('activity_engagement', { activity_id: 'tracing', duration_seconds: 3 });
  expect((provider.log as jest.Mock).mock.calls.filter(([event]) => event === 'activity_open')).toHaveLength(1);
  expect(JSON.stringify((provider.log as jest.Mock).mock.calls)).not.toContain('private');
});

it('drops pending events immediately on revocation and resets provider consent', async () => {
  const { analytics, provider } = setup();
  analytics.navigate('/matching'); await analytics.setEnabled(true); await analytics.flush();
  (provider.log as jest.Mock).mockClear();
  analytics.complete('match'); const revoked = analytics.setEnabled(false);
  analytics.complete('match'); analytics.interact('animals'); await revoked; await analytics.flush();
  expect(provider.log).not.toHaveBeenCalled();
  expect(provider.configure).toHaveBeenLastCalledWith(false);
});

it('fails closed when native configuration fails and survives event errors', async () => {
  const { analytics, provider } = setup();
  (provider.configure as jest.Mock).mockRejectedValueOnce(new Error('native unavailable'));
  analytics.navigate('/games'); await analytics.setEnabled(true);
  analytics.complete('Balloon Pop'); await analytics.flush(); expect(provider.log).not.toHaveBeenCalled();
  await analytics.setEnabled(true);
  (provider.log as jest.Mock).mockRejectedValueOnce(new Error('offline'));
  analytics.complete('Balloon Pop'); await analytics.flush();
  analytics.complete('Animal Match'); await analytics.flush();
  expect(provider.log).toHaveBeenLastCalledWith('round_complete', { activity_id: 'animal_match' });
});

it('allowlists activity IDs and serializes rapid consent changes', async () => {
  const { analytics, provider } = setup();
  analytics.navigate('/learn');
  void analytics.setEnabled(true); await analytics.setEnabled(false);
  analytics.complete('child nickname'); await analytics.flush(); expect(provider.log).not.toHaveBeenCalled();
  await analytics.setEnabled(true); await analytics.flush(); (provider.log as jest.Mock).mockClear();
  analytics.complete('child nickname'); analytics.complete('constructor'); analytics.interact('animals'); analytics.interact('learn');
  await analytics.flush();
  expect(provider.log).toHaveBeenCalledTimes(1);
  expect(provider.log).toHaveBeenCalledWith('activity_interaction', { activity_id: 'learn' });
});

it('tracks mini-game selections, including an initial selection made before consent', async () => {
  const { analytics, provider } = setup();
  analytics.selectMiniGame('Balloon Pop'); analytics.navigate('/games');
  await analytics.setEnabled(true); await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('mini_game_open', { activity_id: 'balloon_pop' });
  (provider.log as jest.Mock).mockClear();
  analytics.selectMiniGame('Animal Match'); analytics.selectMiniGame('Animal Match');
  await analytics.flush(); expect(provider.log).toHaveBeenCalledTimes(1);
  expect(provider.log).toHaveBeenCalledWith('mini_game_open', { activity_id: 'animal_match' });
});

it('does not report a stale mini-game selection on a later visit', async () => {
  const { analytics, provider } = setup();
  analytics.navigate('/games'); analytics.selectMiniGame('Animal Match');
  await analytics.setEnabled(true); await analytics.flush();
  analytics.navigate('/'); await analytics.flush(); (provider.log as jest.Mock).mockClear();
  analytics.navigate('/games'); analytics.selectMiniGame('Balloon Pop'); await analytics.flush();
  const selections = (provider.log as jest.Mock).mock.calls.filter(([event]) => event === 'mini_game_open');
  expect(selections).toEqual([['mini_game_open', { activity_id: 'balloon_pop' }]]);
});

it('reports incremental foreground time without double-counting checkpoints', async () => {
  const { analytics, provider, advance } = setup();
  analytics.navigate('/matching'); await analytics.setEnabled(true);
  advance(30_400); analytics.checkpoint(); advance(30_400); analytics.checkpoint();
  advance(2200); analytics.setForeground(false); advance(120_000); analytics.checkpoint();
  await analytics.flush();
  const engagement = (provider.log as jest.Mock).mock.calls.filter(([event]) => event === 'activity_engagement');
  expect(engagement.reduce((sum, [, value]) => sum + value.duration_seconds, 0)).toBe(63);
  expect(provider.log).toHaveBeenCalledWith('activity_exit', expect.objectContaining({ duration_seconds: 63, exit_reason: 'background' }));
});

it('reports activity outcomes and retries without recording answers or gestures', async () => {
  const { analytics, provider, advance } = setup();
  analytics.navigate('/tracing'); await analytics.setEnabled(true);
  analytics.action('retry'); analytics.action('retry'); // Debounce a double tap.
  advance(500); analytics.action('retry'); analytics.action('trace_clear'); analytics.complete('trace');
  analytics.navigate('/'); await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('activity_exit', expect.objectContaining({ activity_id: 'tracing', completion_count: 1, retry_count: 2, interaction_count: 4, outcome: 'completed' }));
});

it('only projects approved context and ignores unsupported routes, values and actions', async () => {
  const { analytics, provider } = setup();
  analytics.setContext({ language: 'ur', access_tier: 'trial', nickname: 'private' } as never);
  analytics.navigate('/learn'); await analytics.setEnabled(true); await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('activity_open', { activity_id: 'learn', language: 'ur', access_tier: 'trial' });
  (provider.log as jest.Mock).mockClear();
  analytics.preference('nickname' as never, 'private'); analytics.preference('language', 'private');
  analytics.action('private' as never); analytics.selectActivity('/learn?name=private', 'featured');
  analytics.complete('match'); await analytics.flush(); expect(provider.log).not.toHaveBeenCalled();
});

it('captures discovery, locks, parent gate and billing stages only with consent', async () => {
  const { analytics, provider } = setup();
  analytics.navigate('/'); await analytics.setEnabled(true);
  analytics.selectActivity('/learn', 'featured'); analytics.navigate('/learn'); analytics.locked();
  analytics.navigate('/parent-gate'); analytics.gate('hold_start'); analytics.gate('unlocked');
  analytics.navigate('/parent-premium'); analytics.purchase('start'); analytics.purchase('success');
  await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('activity_select', { activity_id: 'learn', source: 'featured' });
  expect(provider.log).toHaveBeenCalledWith('content_locked', { activity_id: 'learn' });
  expect(provider.log).toHaveBeenCalledWith('parent_gate_action', { activity_id: 'parent_gate', action: 'unlocked', source_activity: 'learn' });
  expect(provider.log).toHaveBeenCalledWith('purchase_flow', { activity_id: 'parent_premium', action: 'success', source_activity: 'learn' });
  await analytics.setEnabled(false); (provider.log as jest.Mock).mockClear();
  analytics.purchase('success'); analytics.preference('voice', true); analytics.resource('fallback', 3000);
  await analytics.flush(); expect(provider.log).not.toHaveBeenCalled();
});

it('distinguishes exploration without rewards from reward completion and measures media fallback', async () => {
  const { analytics, provider, advance } = setup();
  analytics.navigate('/colors-shapes'); await analytics.setEnabled(true); analytics.interact('colors_shapes');
  advance(5000); analytics.navigate('/story-quest'); analytics.resource('fallback', 3800);
  await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('activity_exit', expect.objectContaining({ activity_id: 'colors_shapes', outcome: 'no_completion', interaction_count: 1 }));
  expect(provider.log).toHaveBeenCalledWith('resource_load', { activity_id: 'story_quest', resource: 'story_media', status: 'fallback', duration_seconds: 3 });
});

it.each([
  ['/balloon-pop', 'Balloon Pop', 'balloon_pop'],
  ['/first-letter', 'First Letter', 'first_letter'],
  ['/color-pop', 'Color Pop', 'color_pop'],
  ['/shape-hunt', 'Shape Hunt', 'shape_hunt'],
  ['/count-stars', 'Count the Stars', 'count_stars'],
  ['/find-animal', 'Animal Puzzle', 'animal_puzzle'],
  ['/letter-bubbles', 'Letter Bubbles', 'letter_bubbles'],
])('preserves reward and engagement IDs after moving %s out of Mini Games', async (route, reward, id) => {
  const { analytics, provider, advance } = setup();
  analytics.navigate(route);
  await analytics.setEnabled(true);
  analytics.complete(reward);
  advance(3000);
  analytics.navigate('/');
  await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('activity_open', { activity_id: id });
  expect(provider.log).toHaveBeenCalledWith('round_complete', { activity_id: id });
  expect(provider.log).toHaveBeenCalledWith('activity_engagement', { activity_id: id, duration_seconds: 3 });
});

it.each([
  ['/sound-detective', 'sound-detective', 'sound_detective'],
  ['/sort-pattern', 'sort-pattern', 'sort_pattern'],
  ['/more-less-same', 'more-less-same', 'more_less_same'],
])('records the completed learning session on %s with its allowlisted ID', async (route, reward, id) => {
  const { analytics, provider } = setup();
  analytics.navigate(route);
  await analytics.setEnabled(true);
  analytics.complete(reward);
  await analytics.flush();
  expect(provider.log).toHaveBeenCalledWith('round_complete', { activity_id: id });
});
