/**
 * Unit tests for Zod validation schemas.
 *
 * Verifies that the activity schemas accept valid input and reject
 * invalid input with appropriate error messages.
 */

import { describe, it, expect } from 'vitest';
import {
  transportationActivitySchema,
  foodActivitySchema,
  energyActivitySchema,
  shoppingActivitySchema,
  activitySchema,
} from '../../utils/validation';

describe('Validation Schemas', () => {
  // ── Transportation ──────────────────────────────────────
  describe('transportationActivitySchema', () => {
    it('accepts valid transportation activity', () => {
      const result = transportationActivitySchema.safeParse({
        category: 'transportation',
        activityType: 'car',
        details: { mode: 'car', distance: 10 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid transport mode', () => {
      const result = transportationActivitySchema.safeParse({
        category: 'transportation',
        activityType: 'helicopter',
        details: { mode: 'helicopter', distance: 10 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(false);
    });

    it('rejects zero distance', () => {
      const result = transportationActivitySchema.safeParse({
        category: 'transportation',
        activityType: 'car',
        details: { mode: 'car', distance: 0 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(false);
    });

    it('rejects distance above 10000', () => {
      const result = transportationActivitySchema.safeParse({
        category: 'transportation',
        activityType: 'car',
        details: { mode: 'car', distance: 10001 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(false);
    });
  });

  // ── Food ────────────────────────────────────────────────
  describe('foodActivitySchema', () => {
    it('accepts valid food activity', () => {
      const result = foodActivitySchema.safeParse({
        category: 'food',
        activityType: 'beef',
        details: { type: 'beef', quantity: 1.5 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid food type', () => {
      const result = foodActivitySchema.safeParse({
        category: 'food',
        activityType: 'pizza',
        details: { type: 'pizza', quantity: 1 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(false);
    });
  });

  // ── Energy ──────────────────────────────────────────────
  describe('energyActivitySchema', () => {
    it('accepts valid energy activity', () => {
      const result = energyActivitySchema.safeParse({
        category: 'energy',
        activityType: 'electricity',
        details: { source: 'electricity', consumption: 50 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(true);
    });

    it('rejects consumption above 10000', () => {
      const result = energyActivitySchema.safeParse({
        category: 'energy',
        activityType: 'electricity',
        details: { source: 'electricity', consumption: 10001 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(false);
    });
  });

  // ── Shopping ────────────────────────────────────────────
  describe('shoppingActivitySchema', () => {
    it('accepts valid shopping activity', () => {
      const result = shoppingActivitySchema.safeParse({
        category: 'shopping',
        activityType: 'clothing',
        details: { category: 'clothing', quantity: 3 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(true);
    });

    it('rejects non-integer quantity', () => {
      const result = shoppingActivitySchema.safeParse({
        category: 'shopping',
        activityType: 'clothing',
        details: { category: 'clothing', quantity: 1.5 },
        timestamp: new Date('2025-01-01'),
      });
      expect(result.success).toBe(false);
    });
  });

  // ── Union schema ────────────────────────────────────────
  describe('activitySchema (union)', () => {
    it('accepts any valid activity category', () => {
      const valid = activitySchema.safeParse({
        category: 'energy',
        activityType: 'renewable',
        details: { source: 'renewable', consumption: 25 },
        timestamp: new Date('2025-01-01'),
      });
      expect(valid.success).toBe(true);
    });

    it('rejects completely invalid data', () => {
      const invalid = activitySchema.safeParse({ foo: 'bar' });
      expect(invalid.success).toBe(false);
    });
  });
});
