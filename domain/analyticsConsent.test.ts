import { shouldInviteAnalytics } from './analyticsConsent';
it('invites once only, without re-prompting parents who opted out or in', () => {
  expect(shouldInviteAnalytics(true, false, false, 'unseen')).toBe(true);
  expect(shouldInviteAnalytics(false, false, false, 'unseen')).toBe(false);
  expect(shouldInviteAnalytics(true, true, false, 'unseen')).toBe(false);
  expect(shouldInviteAnalytics(true, false, true, 'unseen')).toBe(false);
  expect(shouldInviteAnalytics(true, false, false, 'declined')).toBe(false);
  expect(shouldInviteAnalytics(true, true, true, 'accepted')).toBe(false);
});
