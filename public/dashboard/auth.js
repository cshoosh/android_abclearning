// Authentication is isolated from rendering and the reporting API.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, setPersistence, inMemoryPersistence, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
let auth;
export async function initializeAdminAuth(onChange) {
  const response = await fetch('/__/firebase/init.json', { cache: 'no-store', credentials: 'omit' });
  if (!response.ok) throw Error('auth_setup');
  const config = await response.json();
  // Use the project-managed auth helper and its registered Google OAuth redirect.
  auth = getAuth(initializeApp(config));
  await setPersistence(auth, inMemoryPersistence);
  return onAuthStateChanged(auth, onChange);
}
export async function signInAdmin() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try { return await signInWithPopup(auth, provider); }
  catch (error) { console.warn('dashboard-signin', error.code ?? 'auth/unknown'); throw error; }
}
export const signOutAdmin = () => signOut(auth);
