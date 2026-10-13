import { getApp } from '@react-native-firebase/app';
import { get, getDatabase, ref } from '@react-native-firebase/database';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const REVIEWER_CODE_STORAGE_KEY = 'reviewer-premium-code-v1';
const reviewerDatabase = getDatabase(
  getApp(),
  'https://abc-friends-public-default-rtdb.asia-southeast1.firebasedatabase.app',
);

function normalizedCode(code: string): string {
  return code.trim().replace(/-/g, '').toLowerCase();
}

async function checkCode(code: string): Promise<boolean> {
  const codeHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    normalizedCode(code),
  );

  // Database rules grant access to this exact hash path only when it matches
  // the server-held reviewer hash. The path has no stored value by design.
  await get(ref(reviewerDatabase, `reviewerChecks/${codeHash}`));
  return true;
}

export async function redeemReviewerPremiumCode(code: string): Promise<boolean> {
  const normalized = normalizedCode(code);
  if (!/^[a-f0-9]{48}$/.test(normalized)) return false;

  const valid = await checkCode(normalized);
  if (!valid) return false;
  await SecureStore.setItemAsync(REVIEWER_CODE_STORAGE_KEY, normalized);
  return true;
}

export async function restoreReviewerPremiumAccess(): Promise<boolean | null> {
  const savedCode = await SecureStore.getItemAsync(REVIEWER_CODE_STORAGE_KEY);
  if (!savedCode) return false;

  try {
    const valid = await checkCode(savedCode);
    if (!valid) await SecureStore.deleteItemAsync(REVIEWER_CODE_STORAGE_KEY);
    return valid;
  } catch {
    // Retain the code on transient network errors and fail closed for this session.
    return null;
  }
}
