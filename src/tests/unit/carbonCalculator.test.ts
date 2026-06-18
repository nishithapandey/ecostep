/**
 * Unit tests for CarbonCalculator service.
 *
 * Validates all emission calculation methods against known
 * IPCC/EPA/DEFRA factors, edge cases (zero, negative), and
 * the generic dispatcher.
 */

import { describe, it, expect } from 'vitest';
import { carbonCalculator } from '../../services/calculator/carbon.calculator';

describe('CarbonCalculator', () => {
  // ── Transportation ──────────────────────────────────────
  describe('calculateTransportation', () => {
    it('calculates car emissions correctly (0.192 kg/km)', () => {
      expect(carbonCalculator.calculateTransportation('car', 10)).toBeCloseTo(1.92);
    });

    it('calculates bus emissions correctly (0.089 kg/km)', () => {
      expect(carbonCalculator.calculateTransportation('bus', 20)).toBeCloseTo(1.78);
    });

    it('calculates train emissions correctly (0.041 kg/km)', () => {
      expect(carbonCalculator.calculateTransportation('train', 100)).toBeCloseTo(4.1);
    });

    it('calculates plane emissions correctly (0.255 kg/km)', () => {
      expect(carbonCalculator.calculateTransportation('plane', 500)).toBeCloseTo(127.5);
    });

    it('returns 0 for bicycle', () => {
      expect(carbonCalculator.calculateTransportation('bicycle', 50)).toBe(0);
    });

    it('returns 0 for walking', () => {
      expect(carbonCalculator.calculateTransportation('walking', 5)).toBe(0);
    });

    it('returns 0 for zero distance', () => {
      expect(carbonCalculator.calculateTransportation('car', 0)).toBe(0);
    });

    it('returns 0 for negative distance', () => {
      expect(carbonCalculator.calculateTransportation('car', -10)).toBe(0);
    });
  });

  // ── Food ────────────────────────────────────────────────
  describe('calculateFood', () => {
    it('calculates beef emissions correctly (27.0 kg/kg)', () => {
      expect(carbonCalculator.calculateFood('beef', 1)).toBeCloseTo(27.0);
    });

    it('calculates vegetable emissions correctly (2.0 kg/kg)', () => {
      expect(carbonCalculator.calculateFood('vegetables', 2)).toBeCloseTo(4.0);
    });

    it('returns 0 for negative quantity', () => {
      expect(carbonCalculator.calculateFood('beef', -1)).toBe(0);
    });
  });

  // ── Energy ──────────────────────────────────────────────
  describe('calculateEnergy', () => {
    it('calculates electricity emissions correctly (0.475 kg/kWh)', () => {
      expect(carbonCalculator.calculateEnergy('electricity', 10)).toBeCloseTo(4.75);
    });

    it('calculates natural gas emissions (0.185 kg/kWh)', () => {
      expect(carbonCalculator.calculateEnergy('natural_gas', 100)).toBeCloseTo(18.5);
    });

    it('returns 0 for renewable', () => {
      expect(carbonCalculator.calculateEnergy('renewable', 100)).toBe(0);
    });

    it('returns 0 for negative consumption', () => {
      expect(carbonCalculator.calculateEnergy('electricity', -5)).toBe(0);
    });
  });

  // ── Shopping ────────────────────────────────────────────
  describe('calculateShopping', () => {
    it('calculates clothing emissions (6.5 kg/item)', () => {
      expect(carbonCalculator.calculateShopping('clothing', 3)).toBeCloseTo(19.5);
    });

    it('calculates electronics emissions (100.0 kg/item)', () => {
      expect(carbonCalculator.calculateShopping('electronics', 1)).toBeCloseTo(100.0);
    });

    it('returns 0 for negative quantity', () => {
      expect(carbonCalculator.calculateShopping('clothing', -2)).toBe(0);
    });
  });

  // ── Generic dispatcher ──────────────────────────────────
  describe('calculateActivity', () => {
    it('dispatches transportation correctly', () => {
      const result = carbonCalculator.calculateActivity('transportation', {
        mode: 'car',
        distance: 10,
      });
      expect(result).toBeCloseTo(1.92);
    });

    it('dispatches food correctly', () => {
      const result = carbonCalculator.calculateActivity('food', {
        type: 'beef',
        quantity: 1,
      });
      expect(result).toBeCloseTo(27.0);
    });

    it('dispatches energy correctly', () => {
      const result = carbonCalculator.calculateActivity('energy', {
        source: 'electricity',
        consumption: 10,
      });
      expect(result).toBeCloseTo(4.75);
    });

    it('dispatches shopping correctly', () => {
      const result = carbonCalculator.calculateActivity('shopping', {
        category: 'electronics',
        quantity: 1,
      });
      expect(result).toBeCloseTo(100.0);
    });
  });

  // ── Utility methods ─────────────────────────────────────
  describe('formatEmissions', () => {
    it('formats to 2 decimal places', () => {
      expect(carbonCalculator.formatEmissions(1.926)).toBe('1.93');
      expect(carbonCalculator.formatEmissions(0)).toBe('0.00');
    });
  });

  describe('calculateCarbonSaved', () => {
    it('returns positive delta', () => {
      expect(carbonCalculator.calculateCarbonSaved(3, 10)).toBe(7);
    });

    it('returns 0 when actual exceeds baseline', () => {
      expect(carbonCalculator.calculateCarbonSaved(15, 10)).toBe(0);
    });
  });

  describe('projectEmissions', () => {
    it('projects linearly', () => {
      expect(carbonCalculator.projectEmissions(2.5, 30)).toBeCloseTo(75);
    });
  });
});
