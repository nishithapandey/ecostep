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

/** Aggregated emission statistics. */
export interface ActivityStats {
  today: number;
  week: number;
  total: number;
  count: number;
}

/** Category emission totals for chart data. */
export interface CategoryTotal {
  name: string;
  value: number;
}

/**
 * Hook return type for activity management.
 */
export interface UseActivitiesReturn {
  activities: StoredActivity[];
  stats: ActivityStats;
  categoryTotals: CategoryTotal[];
  logActivity: (
    category: ActivityCategory,
    subType: string,
    amount: number
  ) => number;
  deleteActivity: (id: string) => void;
  clearAll: () => void;
}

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
    const weekAgo = new Date(now.getTime() - 7 * 86_400_000);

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
    const map: Record<string, number> = {};
    for (const a of activities) {
      map[a.category] = (map[a.category] ?? 0) + a.emissions;
    }
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value: +value.toFixed(2) }));
  }, [activities]);

  /** Log a new activity and return the computed emissions. */
  const logActivity = useCallback(
    (category: ActivityCategory, subType: string, amount: number): number => {
      let details: Record<string, unknown>;
      let emissions: number;

      switch (category) {
        case 'transportation':
          details = { mode: subType, distance: amount };
          emissions = carbonCalculator.calculateTransportation(
            subType as TransportationMode,
            amount
          );
          break;
        case 'food':
          details = { type: subType, quantity: amount };
          emissions = carbonCalculator.calculateFood(subType as FoodType, amount);
          break;
        case 'energy':
          details = { source: subType, consumption: amount };
          emissions = carbonCalculator.calculateEnergy(
            subType as EnergySource,
            amount
          );
          break;
        case 'shopping':
          details = { category: subType, quantity: amount };
          emissions = carbonCalculator.calculateShopping(
            subType as ShoppingCategory,
            amount
          );
          break;
        default:
          return 0;
      }

      storageService.addActivity({
        category,
        activityType: subType,
        details: details as never,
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
