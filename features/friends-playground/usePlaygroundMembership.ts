import { useAppStore } from '../../store/useAppStore';

export function usePlaygroundMembership() {
  return useAppStore((state) => {
    if (state.hydrated && state.premium) return 'premium';
    if (state.hydrated && state.purchaseStatusChecked) return 'free';
    return 'pending';
  });
}
