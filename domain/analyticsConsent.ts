export function shouldInviteAnalytics(available: boolean, enabled: boolean, seen: boolean, choice: string) {
  return available && !enabled && !seen && choice === 'unseen';
}
