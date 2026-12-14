/** Unknown/invalid delivery sizes stay indeterminate rather than showing NaN. */
export function downloadPercentage(downloaded: number, total: number): number | null {
  if (!Number.isFinite(downloaded) || !Number.isFinite(total) || total <= 0) return null;
  return Math.floor(Math.max(0, Math.min(1, downloaded / total)) * 100);
}
