/**
 * Shared UI constants used across multiple pages and components.
 *
 * Centralises category labels, icons, and colours to eliminate
 * duplication and ensure visual consistency.
 *
 * @module constants/ui
 */

import type { ActivityCategory, PlaceType } from '../types';

/** Emoji icons for each activity category. */
export const CATEGORY_ICONS: Readonly<Record<ActivityCategory, string>> = {
  transportation: '🚗',
  food: '🍽️',
  energy: '⚡',
  shopping: '🛒',
} as const;

/** Human-readable labels for each activity category. */
export const CATEGORY_LABELS: Readonly<Record<ActivityCategory, string>> = {
  transportation: 'Transportation',
  food: 'Food & Diet',
  energy: 'Energy',
  shopping: 'Shopping',
} as const;

/** Emoji icons for eco-friendly place types. */
export const PLACE_ICONS: Readonly<Record<PlaceType, string>> = {
  ev_charging: '⚡',
  bike_rental: '🚲',
  recycling_center: '♻️',
  transit_station: '🚇',
  eco_store: '🌿',
  farmers_market: '🥕',
} as const;

/** Human-readable labels for eco-friendly place types. */
export const PLACE_LABELS: Readonly<Record<PlaceType, string>> = {
  ev_charging: 'EV Charging',
  bike_rental: 'Bike Rental',
  recycling_center: 'Recycling',
  transit_station: 'Transit',
  eco_store: 'Eco Store',
  farmers_market: 'Farmers Market',
} as const;

/**
 * Average daily carbon footprint per person (kg CO₂e/day).
 *
 * Source: Global Carbon Atlas — world average ≈ 4.8 tonnes/year → 13.15 kg/day.
 */
export const GLOBAL_AVG_DAILY_KG = 13.15;

/**
 * Convert kg CO₂ to human-friendly equivalents.
 *
 * @param kgCo2 - Emissions in kilograms of CO₂e.
 * @returns An object with tree-equivalent and driving-equivalent values.
 */
export function carbonEquivalents(kgCo2: number): {
  treeDays: number;
  drivingKm: number;
  smartphoneCharges: number;
} {
  return {
    /** 1 tree absorbs ≈ 22 kg CO₂/year → 0.06 kg/day */
    treeDays: Math.round(kgCo2 / 0.06),
    /** Average car emits ≈ 0.192 kg CO₂/km */
    drivingKm: Math.round(kgCo2 / 0.192),
    /** Charging a smartphone ≈ 0.008 kg CO₂ */
    smartphoneCharges: Math.round(kgCo2 / 0.008),
  };
}
