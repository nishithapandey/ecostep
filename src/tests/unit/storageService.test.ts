/**
 * Unit tests for StorageService.
 *
 * Uses a mock localStorage to verify CRUD operations, error
 * handling for corrupt data, and UUID generation.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { storageService } from '../../services/storage.service';

// Create a minimal mock for localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((): string | null => null),
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('StorageService', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  // ── getActivities ──────────────────────────────────────
  describe('getActivities', () => {
    it('returns empty array when no data stored', () => {
      expect(storageService.getActivities()).toEqual([]);
    });

    it('returns empty array for corrupt JSON', () => {
      localStorageMock.setItem('ecostep_activities', '{bad json}');
      // Reset mock so getItem returns the corrupt data
      localStorageMock.getItem.mockReturnValueOnce('{bad json}');
      const result = storageService.getActivities();
      expect(result).toEqual([]);
    });

    it('returns empty array when stored value is not an array', () => {
      localStorageMock.getItem.mockReturnValueOnce('"not an array"');
      const result = storageService.getActivities();
      expect(result).toEqual([]);
    });
  });

  // ── addActivity ────────────────────────────────────────
  describe('addActivity', () => {
    it('adds an activity with UUID and ISO timestamp', () => {
      const activity = storageService.addActivity({
        category: 'transportation',
        activityType: 'car',
        details: { mode: 'car' as const, distance: 10 },
        emissions: 1.92,
      });

      expect(activity.id).toBeDefined();
      expect(activity.id.length).toBeGreaterThan(10);
      expect(activity.timestamp).toBeDefined();
      expect(new Date(activity.timestamp).toISOString()).toBe(activity.timestamp);
    });

    it('persists to localStorage', () => {
      storageService.addActivity({
        category: 'food',
        activityType: 'beef',
        details: { type: 'beef' as const, quantity: 1 },
        emissions: 27.0,
      });

      expect(localStorageMock.setItem).toHaveBeenCalled();
      const calls = localStorageMock.setItem.mock.calls;
      const lastCall = calls[calls.length - 1];
      expect(lastCall).toBeDefined();
      const stored = lastCall![1];
      const parsed = JSON.parse(stored) as unknown[];
      expect(parsed).toHaveLength(1);
    });
  });

  // ── deleteActivity ─────────────────────────────────────
  describe('deleteActivity', () => {
    it('removes the correct activity by ID', () => {
      const a1 = storageService.addActivity({
        category: 'transportation',
        activityType: 'car',
        details: { mode: 'car' as const, distance: 5 },
        emissions: 0.96,
      });

      storageService.addActivity({
        category: 'energy',
        activityType: 'electricity',
        details: { source: 'electricity' as const, consumption: 10 },
        emissions: 4.75,
      });

      storageService.deleteActivity(a1.id);
      const remaining = storageService.getActivities();
      expect(remaining).toHaveLength(1);
      expect(remaining[0]?.category).toBe('energy');
    });
  });

  // ── clearAll ───────────────────────────────────────────
  describe('clearAll', () => {
    it('removes all activities', () => {
      storageService.addActivity({
        category: 'shopping',
        activityType: 'clothing',
        details: { category: 'clothing' as const, quantity: 2 },
        emissions: 13.0,
      });
      storageService.clearAll();
      expect(storageService.getActivities()).toEqual([]);
    });
  });

  // ── Cached tips ────────────────────────────────────────
  describe('getCachedTip / cacheTip', () => {
    it('returns null when no tip cached', () => {
      expect(storageService.getCachedTip()).toBeNull();
    });

    it('stores and retrieves today\'s tip', () => {
      storageService.cacheTip('Test tip');
      const tip = storageService.getCachedTip();
      expect(tip?.text).toBe('Test tip');
    });
  });
});
