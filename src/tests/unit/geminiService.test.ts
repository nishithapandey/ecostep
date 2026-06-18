/**
 * Unit tests for Gemini Service.
 *
 * Validates fallback behavior when Gemini API is not configured.
 */

import { describe, it, expect } from 'vitest';
import {
  getGeminiInsights,
  FALLBACK_INSIGHTS,
} from '../../services/gemini/gemini.service';
import type { EmissionBreakdown } from '../../types';

const TEST_BREAKDOWN: EmissionBreakdown = {
  transportation: 5.5,
  food: 10.2,
  energy: 3.0,
  shopping: 2.0,
  total: 20.7,
};

describe('Gemini Service', () => {
  it('returns fallback insights when API key is not configured', async () => {
    const result = await getGeminiInsights(TEST_BREAKDOWN);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('fallback insights have correct shape', () => {
    for (const tip of FALLBACK_INSIGHTS) {
      expect(tip).toHaveProperty('category');
      expect(tip).toHaveProperty('recommendation');
      expect(tip).toHaveProperty('estimatedReduction');
      expect(tip).toHaveProperty('priority');
      expect(typeof tip.recommendation).toBe('string');
      expect(typeof tip.estimatedReduction).toBe('number');
      expect(['high', 'medium', 'low']).toContain(tip.priority);
    }
  });

  it('returns at least 3 fallback insights', () => {
    expect(FALLBACK_INSIGHTS.length).toBeGreaterThanOrEqual(3);
  });

  it('fallback insights cover multiple categories', () => {
    const categories = new Set(FALLBACK_INSIGHTS.map((t) => t.category));
    expect(categories.size).toBeGreaterThanOrEqual(3);
  });
});
