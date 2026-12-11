let pendingCheckouts = 0;
const listeners = new Set<() => void>();

export function isParentCheckoutActive(): boolean {
  return pendingCheckouts > 0;
}

export function subscribeParentCheckout(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export async function withParentCheckoutSession<T>(checkout: () => Promise<T>): Promise<T> {
  pendingCheckouts += 1;
  listeners.forEach(listener => listener());
  try {
    return await checkout();
  } finally {
    pendingCheckouts -= 1;
    listeners.forEach(listener => listener());
  }
}
