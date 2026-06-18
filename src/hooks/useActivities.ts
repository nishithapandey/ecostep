/**
 * useActivities — Custom hook for activity state management.
 *
 * Encapsulates all activity CRUD logic, provides memoised
 * statistics, and synchronises with the storage service.
 *
 * @module hooks/useActivities
 */

import { useState, useMemo, useCallback } from 'react';
import {
  storageService,
  type StoredActivity,
} from '../services/storage.service';
import { carbonCalculator } from '../services/calculator/carbon.calculator';
import type {
  ActivityCategory,
  TransportationMode,
  FoodType,
  EnergySource,
  ShoppingCategory,
} from '../types';

// ── Return Types ──────────────────────────────────────────────

/** Aggregated emission statistics. */
export interface ActivityStats {
  readonly today: number;
  readonly week: number;
  readonly total: number;
  readonly count: number;
}

/** Category emission totals for chart data. */
export interface CategoryTotal {
  readonly name: string;
  readonly value: number;
}

/** Hook return type for activity management. */
export interface UseActivitiesReturn {
  readonly activities: readonly StoredActivity[];
  readonly stats: ActivityStats;
  readonly categoryTotals: readonly CategoryTotal[];
  readonly logActivity: (
    category: ActivityCategory,
    subType: string,
    amount: number
  ) => number;
  readonly deleteActivity: (id: string) => void;
  readonly clearAll: () => void;
}

// ── Helpers ───────────────────────────────────────────────────

/** Milliseconds in one day. */
const MS_PER_DAY = 86_400_000;

/**
 * Build activity details object based on category.
 *
 * Separates the mapping logic from the hook to keep functions small.
 */
function buildDetails(
  category: ActivityCategory,
  subType: string,
  amount: number
): { details: Record<string, unknown>; emissions: number } {
  switch (category) {
    case 'transportation':
      return {
        details: { mode: subType, distance: amount },
        emissions: carbonCalculator.calculateTransportation(
          subType as TransportationMode,
          amount
        ),
      };
    case 'food':
      return {
        details: { type: subType, quantity: amount },
        emissions: carbonCalculator.calculateFood(
          subType as FoodType,
          amount
        ),
      };
    case 'energy':
      return {
        details: { source: subType, consumption: amount },
        emissions: carbonCalculator.calculateEnergy(
          subType as EnergySource,
          amount
        ),
      };
    case 'shopping':
      return {
        details: { category: subType, quantity: amount },
        emissions: carbonCalculator.calculateShopping(
          subType as ShoppingCategory,
          amount
        ),
      };
  }
}

// ── Hook ──────────────────────────────────────────────────────

/**
 * Manages the full lifecycle of carbon-tracking activities.
 *
 * @returns State, computed statistics, and CRUD methods.
 */
export function useActivities(): UseActivitiesReturn {
  const [activities, setActivities] = useState<StoredActivity[]>(
    () => storageService.getActivities()
  );

  /** Aggregated stats with single-pass computation. */
  const stats = useMemo<ActivityStats>(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const weekAgo = new Date(now.getTime() - 7 * MS_PER_DAY);

    let today = 0;
    let week = 0;
    let total = 0;

    for (const a of activities) {
      const d = new Date(a.timestamp);
      total += a.emissions;
      if (d.toDateString() === todayStr) today += a.emissions;
      if (d >= weekAgo) week += a.emissions;
    }

    return { today, week, total, count: activities.length };
  }, [activities]);

  /** Emission totals grouped by category for charts. */
  const categoryTotals = useMemo<CategoryTotal[]>(() => {
    const map = new Map<string, number>();
    for (const a of activities) {
      map.set(a.category, (map.get(a.category) ?? 0) + a.emissions);
    }
    return Array.from(map.entries())
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value: +value.toFixed(2) }));
  }, [activities]);

  /** Log a new activity and return the computed emissions. */
  const logActivity = useCallback(
    (category: ActivityCategory, subType: string, amount: number): number => {
      const { details, emissions } = buildDetails(category, subType, amount);

      storageService.addActivity({
        category,
        activityType: subType,
        details: details as unknown as StoredActivity['details'],
        emissions,
      });

      setActivities([...storageService.getActivities()]);
      return emissions;
    },
    []
  );

  /** Delete an activity by ID. */
  const deleteActivity = useCallback((id: string) => {
    storageService.deleteActivity(id);
    setActivities([...storageService.getActivities()]);
  }, []);

  /** Clear all activities. */
  const clearAll = useCallback(() => {
    storageService.clearAll();
    setActivities([]);
  }, []);

  return {
    activities,
    stats,
    categoryTotals,
    logActivity,
    deleteActivity,
    clearAll,
  };
}
