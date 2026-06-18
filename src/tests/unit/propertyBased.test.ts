/**
 * Property-based tests using fast-check.
 *
 * Validates invariants of the carbon calculator across
 * random input distributions.
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { carbonCalculator } from '../../services/calculator/carbon.calculator';

describe('Carbon Calculator (property-based)', () => {
  it('transportation emissions are always non-negative', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('car', 'bus', 'train', 'plane', 'bicycle', 'walking' as const),
        fc.float({ min: 0, max: 10000, noNaN: true }),
        (mode, distance) => {
          const result = carbonCalculator.calculateTransportation(mode, distance);
          expect(result).toBeGreaterThanOrEqual(0);
        }
      )
    );
  });

  it('food emissions are always non-negative', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('beef', 'poultry', 'fish', 'vegetables', 'dairy' as const),
        fc.float({ min: 0, max: 100, noNaN: true }),
        (type, quantity) => {
          const result = carbonCalculator.calculateFood(type, quantity);
          expect(result).toBeGreaterThanOrEqual(0);
        }
      )
    );
  });

  it('energy emissions are always non-negative', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('electricity', 'natural_gas', 'renewable' as const),
        fc.float({ min: 0, max: 5000, noNaN: true }),
        (source, consumption) => {
          const result = carbonCalculator.calculateEnergy(source, consumption);
          expect(result).toBeGreaterThanOrEqual(0);
        }
      )
    );
  });

  it('shopping emissions are always non-negative', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('clothing', 'electronics', 'household_goods' as const),
        fc.float({ min: 0, max: 100, noNaN: true }),
        (category, quantity) => {
          const result = carbonCalculator.calculateShopping(category, quantity);
          expect(result).toBeGreaterThanOrEqual(0);
        }
      )
    );
  });

  it('emissions scale linearly with distance for transportation', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('car', 'bus', 'train' as const),
        fc.float({ min: 1, max: 1000, noNaN: true }),
        (mode, distance) => {
          const single = carbonCalculator.calculateTransportation(mode, distance);
          const double = carbonCalculator.calculateTransportation(mode, distance * 2);
          // Double the distance should produce double the emissions (±0.01 for rounding)
          expect(Math.abs(double - single * 2)).toBeLessThan(0.01);
        }
      )
    );
  });

  it('zero-emission modes always return 0', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('bicycle', 'walking' as const),
        fc.float({ min: 0, max: 10000, noNaN: true }),
        (mode, distance) => {
          expect(carbonCalculator.calculateTransportation(mode, distance)).toBe(0);
        }
      )
    );
  });

  it('renewable energy always returns 0', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 10000, noNaN: true }),
        (consumption) => {
          expect(carbonCalculator.calculateEnergy('renewable', consumption)).toBe(0);
        }
      )
    );
  });
});
