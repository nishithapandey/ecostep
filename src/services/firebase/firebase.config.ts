/**
 * Firebase Configuration — Initialises Firebase SDK with
 * environment variables from `.env`.
 *
 * Exports the shared `app`, `auth`, and `db` instances used across
 * the application.  Falls back gracefully when keys are missing or
 * set to demo values.
 *
 * @module services/firebase
 */

import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  type Firestore,
} from 'firebase/firestore';

/** Firebase configuration sourced from Vite environment variables. */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
};

/** Whether real (non-demo) Firebase credentials are configured. */
export const isFirebaseConfigured: boolean =
  !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('demo');

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

/**
 * Initialise Firebase only when real credentials are present.
 * This prevents SDK errors when running with demo `.env` values.
 */
if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);

    // Sign in anonymously so Firestore security rules can reference
    // `request.auth.uid` even without a full auth flow.
    signInAnonymously(auth).catch((error: unknown) => {
      console.warn('[EcoStep] Anonymous auth failed:', error);
    });
  } catch (error: unknown) {
    console.warn('[EcoStep] Firebase initialisation skipped:', error);
  }
}

export { app, auth, db };
