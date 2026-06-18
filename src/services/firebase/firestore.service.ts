/**
 * Firestore Service — Cloud persistence layer for EcoStep.
 *
 * Provides CRUD operations against the Firebase Firestore `activities`
 * collection.  All methods gracefully fall back to returning empty
 * results when Firebase is not configured.
 *
 * @module services/firebase/firestore
 */

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.config';

const COLLECTION_NAME = 'activities';

/** Shape of a Firestore activity document. */
export interface FirestoreActivity {
  category: string;
  activityType: string;
  details: Record<string, unknown>;
  emissions: number;
  timestamp: string;
}

/**
 * Write a new activity document to Firestore.
 *
 * @returns The new document ID, or `null` if Firebase is unavailable.
 */
export async function addFirestoreActivity(
  activity: FirestoreActivity
): Promise<string | null> {
  if (!isFirebaseConfigured || !db) return null;

  try {
    const ref = await addDoc(
      collection(db as Firestore, COLLECTION_NAME),
      {
        ...activity,
        createdAt: serverTimestamp(),
      }
    );
    return ref.id;
  } catch (error: unknown) {
    console.warn('[EcoStep] Firestore write failed:', error);
    return null;
  }
}

/**
 * Retrieve all activity documents from Firestore, ordered by timestamp.
 *
 * @returns Array of activities, or `[]` if Firebase is unavailable.
 */
export async function getFirestoreActivities(): Promise<
  (FirestoreActivity & { id: string })[]
> {
  if (!isFirebaseConfigured || !db) return [];

  try {
    const q = query(
      collection(db as Firestore, COLLECTION_NAME),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as FirestoreActivity),
    }));
  } catch (error: unknown) {
    console.warn('[EcoStep] Firestore read failed:', error);
    return [];
  }
}

/**
 * Delete an activity document from Firestore by ID.
 */
export async function deleteFirestoreActivity(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;

  try {
    await deleteDoc(doc(db as Firestore, COLLECTION_NAME, id));
  } catch (error: unknown) {
    console.warn('[EcoStep] Firestore delete failed:', error);
  }
}
