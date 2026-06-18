/**
 * Unit tests for Maps Service.
 *
 * Validates fallback places data and search functionality.
 */

import { describe, it, expect } from 'vitest';
import {
  getAllFallbackPlaces,
  FALLBACK_PLACES,
} from '../../services/maps/maps.service';

describe('Maps Service', () => {
  it('returns all fallback places', () => {
    const places = getAllFallbackPlaces();
    expect(Array.isArray(places)).toBe(true);
    expect(places.length).toBeGreaterThanOrEqual(3);
  });

  it('fallback places have correct shape', () => {
    for (const place of FALLBACK_PLACES) {
      expect(place).toHaveProperty('id');
      expect(place).toHaveProperty('name');
      expect(place).toHaveProperty('type');
      expect(place).toHaveProperty('location');
      expect(place).toHaveProperty('address');
      expect(place).toHaveProperty('distance');
      expect(place.location).toHaveProperty('lat');
      expect(place.location).toHaveProperty('lng');
      expect(typeof place.name).toBe('string');
      expect(typeof place.distance).toBe('number');
    }
  });

  it('fallback places cover multiple eco-place types', () => {
    const types = new Set(FALLBACK_PLACES.map((p) => p.type));
    expect(types.size).toBeGreaterThanOrEqual(3);
  });

  it('each place has valid coordinates', () => {
    for (const place of FALLBACK_PLACES) {
      expect(place.location.lat).toBeGreaterThanOrEqual(-90);
      expect(place.location.lat).toBeLessThanOrEqual(90);
      expect(place.location.lng).toBeGreaterThanOrEqual(-180);
      expect(place.location.lng).toBeLessThanOrEqual(180);
    }
  });

  it('each place has non-negative distance', () => {
    for (const place of FALLBACK_PLACES) {
      expect(place.distance).toBeGreaterThanOrEqual(0);
    }
  });
});
