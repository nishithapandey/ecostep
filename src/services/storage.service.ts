/**
 * Storage Service — Secure localStorage abstraction.
 *
 * Uses `crypto.randomUUID()` for collision-safe IDs and wraps all
 * JSON operations in try/catch to handle corrupt data gracefully.
 *
 * @module services/storage
 */

import type { ActivityCategory, ActivityDetails } from '../types';

/** Shape of a persisted activity record. */
export interface StoredActivity {
  id: string;
  category: ActivityCategory;
  activityType: string;
  details: ActivityDetails;
  emissions: number;
  timestamp: string; // ISO-8601
}

/** Shape of a daily tip stored in localStorage to avoid re-fetching. */
export interface StoredTip {
  text: string;
  date: string; // YYYY-MM-DD
}

/**
 * Provides CRUD operations over `localStorage` with defensive JSON
 * parsing and cryptographically-safe unique IDs.
 */
class StorageService {
  private readonly ACTIVITIES_KEY = 'ecostep_activities';
  private readonly TIPS_KEY = 'ecostep_tips';

  // ── Activities ────────────────────────────────────────────

  /** Retrieve all stored activities, returning `[]` on corrupt data. */
  getActivities(): StoredActivity[] {
    try {
      const raw = localStorage.getItem(this.ACTIVITIES_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed as StoredActivity[];
    } catch {
      // Corrupt JSON — reset storage to prevent cascading failures
      localStorage.removeItem(this.ACTIVITIES_KEY);
      return [];
    }
  }

  /** Persist a new activity and return the stored record. */
  addActivity(
    activity: Omit<StoredActivity, 'id' | 'timestamp'>
  ): StoredActivity {
    const activities = this.getActivities();
    const newActivity: StoredActivity = {
      ...activity,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    activities.push(newActivity);
    localStorage.setItem(
      this.ACTIVITIES_KEY,
      JSON.stringify(activities)
    );
    return newActivity;
  }

  /** Delete an activity by ID. */
  deleteActivity(id: string): void {
    const activities = this.getActivities().filter((a) => a.id !== id);
    localStorage.setItem(
      this.ACTIVITIES_KEY,
      JSON.stringify(activities)
    );
  }

  /** Remove all stored activities. */
  clearAll(): void {
    localStorage.removeItem(this.ACTIVITIES_KEY);
  }

  // ── Cached Gemini Tips ────────────────────────────────────

  /** Retrieve today's cached Gemini tip (if any). */
  getCachedTip(): StoredTip | null {
    try {
      const raw = localStorage.getItem(this.TIPS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredTip;
      const today = new Date().toISOString().slice(0, 10);
      return parsed.date === today ? parsed : null;
    } catch {
      localStorage.removeItem(this.TIPS_KEY);
      return null;
    }
  }

  /** Cache a Gemini tip for today. */
  cacheTip(text: string): void {
    const tip: StoredTip = {
      text,
      date: new Date().toISOString().slice(0, 10),
    };
    localStorage.setItem(this.TIPS_KEY, JSON.stringify(tip));
  }
}

export const storageService = new StorageService();
