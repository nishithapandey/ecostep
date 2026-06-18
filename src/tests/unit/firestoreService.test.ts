/**
 * Unit tests for Firestore Service.
 *
 * Validates that Firestore CRUD operations gracefully handle
 * the case when Firebase is not configured (returns null/empty).
 */

import { describe, it, expect } from 'vitest';
import {
  addFirestoreActivity,
  getFirestoreActivities,
  deleteFirestoreActivity,
} from '../../services/firebase/firestore.service';

describe('Firestore Service', () => {
  describe('when Firebase is not configured', () => {
    it('addFirestoreActivity returns null', async () => {
      const result = await addFirestoreActivity({
        category: 'transportation',
        activityType: 'car',
        details: { mode: 'car', distance: 10 },
        emissions: 1.92,
        timestamp: new Date().toISOString(),
      });
      expect(result).toBeNull();
    });

    it('getFirestoreActivities returns empty array', async () => {
      const result = await getFirestoreActivities();
      expect(result).toEqual([]);
    });

    it('deleteFirestoreActivity completes without error', async () => {
      await expect(
        deleteFirestoreActivity('test-id')
      ).resolves.toBeUndefined();
    });
  });

  describe('graceful degradation', () => {
    it('addFirestoreActivity handles errors gracefully', async () => {
      const result = await addFirestoreActivity({
        category: 'food',
        activityType: 'beef',
        details: { type: 'beef', quantity: 1 },
        emissions: 27.0,
        timestamp: new Date().toISOString(),
      });
      // Should return null, not throw
      expect(result).toBeNull();
    });

    it('getFirestoreActivities handles errors gracefully', async () => {
      const result = await getFirestoreActivities();
      // Should return [], not throw
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
