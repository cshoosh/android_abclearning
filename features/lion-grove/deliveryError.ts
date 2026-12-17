/** Play's native rejection includes its numeric SplitInstall error in the message. */
export function deliveryErrorStatus(error: unknown): 'storeRequired' | 'downloadError' {
  const message = error && typeof error === 'object' && 'message' in error
    ? String(error.message) : '';
  return /APP_NOT_OWNED|Split Install Error\(-15\)|Play delivery error -15\b/.test(message)
    ? 'storeRequired' : 'downloadError';
}
