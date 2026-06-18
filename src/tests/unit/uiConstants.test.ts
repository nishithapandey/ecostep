/**
 * Unit tests for UI constants and carbon equivalents utility.
 *
 * Validates shared constants integrity and equivalents formula correctness.
 */

import { describe, it, expect } from 'vitest';
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  PLACE_ICONS,
  PLACE_LABELS,
  GLOBAL_AVG_DAILY_KG,
  carbonEquivalents,
} from '../../constants/ui.constants';

describe('UI Constants', () => {
  it('CATEGORY_ICONS covers all 4 activity categories', () => {
    expect(Object.keys(CATEGORY_ICONS)).toHaveLength(4);
    expect(CATEGORY_ICONS.transportation).toBeDefined();
    expect(CATEGORY_ICONS.food).toBeDefined();
    expect(CATEGORY_ICONS.energy).toBeDefined();
    expect(CATEGORY_ICONS.shopping).toBeDefined();
  });

  it('CATEGORY_LABELS covers all 4 activity categories', () => {
    expect(Object.keys(CATEGORY_LABELS)).toHaveLength(4);
    for (const label of Object.values(CATEGORY_LABELS)) {
      expect(typeof label).toBe('string');
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it('PLACE_ICONS covers all 6 eco-place types', () => {
    expect(Object.keys(PLACE_ICONS)).toHaveLength(6);
  });

  it('PLACE_LABELS covers all 6 eco-place types', () => {
    expect(Object.keys(PLACE_LABELS)).toHaveLength(6);
  });

  it('GLOBAL_AVG_DAILY_KG is a positive number', () => {
    expect(GLOBAL_AVG_DAILY_KG).toBeGreaterThan(0);
    expect(typeof GLOBAL_AVG_DAILY_KG).toBe('number');
  });
});

describe('carbonEquivalents', () => {
  it('returns all three equivalents', () => {
    const result = carbonEquivalents(10);
    expect(result).toHaveProperty('treeDays');
    expect(result).toHaveProperty('drivingKm');
    expect(result).toHaveProperty('smartphoneCharges');
  });

  it('returns 0 for all equivalents when emissions are 0', () => {
    const result = carbonEquivalents(0);
    expect(result.treeDays).toBe(0);
    expect(result.drivingKm).toBe(0);
    expect(result.smartphoneCharges).toBe(0);
  });

  it('computes correct tree-days (1 tree absorbs ~0.06 kg/day)', () => {
    const result = carbonEquivalents(6);
    // 6 / 0.06 = 100
    expect(result.treeDays).toBe(100);
  });

  it('computes correct driving km (0.192 kg CO₂/km)', () => {
    const result = carbonEquivalents(19.2);
    // 19.2 / 0.192 = 100
    expect(result.drivingKm).toBe(100);
  });

  it('scales proportionally with input', () => {
    const small = carbonEquivalents(5);
    const large = carbonEquivalents(10);
    // Allow ±1 for rounding differences
    expect(Math.abs(large.treeDays - small.treeDays * 2)).toBeLessThanOrEqual(1);
  });
});
