// Authentication is isolated from rendering and the reporting API.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, setPersistence, inMemoryPersistence, signInWithPopup, reauthenticateWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
let auth;
let analyticsAccess = null;
export async function initializeAdminAuth(onChange) {
  const response = await fetch('/__/firebase/init.json', { cache: 'no-store', credentials: 'omit' });
  if (!response.ok) throw Error('auth_setup');
  const config = await response.json();
  // Use the project-managed auth helper and its registered Google OAuth redirect.
  auth = getAuth(initializeApp(config));
  await setPersistence(auth, inMemoryPersistence);
  return onAuthStateChanged(auth, user => {
    if (!user || analyticsAccess?.uid !== user.uid) analyticsAccess = null;
    onChange(user);
  });
}
export async function signInAdmin() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try { return await signInWithPopup(auth, provider); }
  catch (error) { console.warn('dashboard-signin', error.code ?? 'auth/unknown'); throw error; }
}
export const disconnectGoogleAnalytics = () => { analyticsAccess = null; };
export function googleAnalyticsToken(uid) {
  if (analyticsAccess?.uid !== uid || analyticsAccess.expiresAt <= Date.now()) return null;
  return analyticsAccess.token;
}
export async function connectGoogleAnalytics() {
  const current = auth.currentUser;
  if (!current) throw Error('sign_in_required');
  const provider = new GoogleAuthProvider();
  provider.addScope('https://www.googleapis.com/auth/analytics.readonly');
  provider.setCustomParameters({ login_hint: current.email, prompt: 'consent' });
  const result = await reauthenticateWithPopup(current, provider);
  const token = GoogleAuthProvider.credentialFromResult(result)?.accessToken;
  if (!token || auth.currentUser?.uid !== current.uid) throw Error('google_connection_required');
  // Conservative lifetime. No refresh token or Google credential is persisted.
  analyticsAccess = { uid: current.uid, token, expiresAt: Date.now() + 50 * 60_000 };
}
export const signOutAdmin = () => { analyticsAccess = null; return signOut(auth); };
