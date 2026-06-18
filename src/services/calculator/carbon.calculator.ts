/**
 * Carbon Calculator — Pure-function emission computation engine.
 *
 * All calculation methods are stateless and use the centralised
 * emission factors from `constants/emissionFactors.ts`.
 *
 * @module services/calculator
 */

import { EMISSION_FACTORS } from '../../constants/emissionFactors';
import type {
  TransportationMode,
  FoodType,
  EnergySource,
  ShoppingCategory,
  ActivityCategory,
  ActivityDetails,
} from '../../types';

/**
 * Provides CO₂e emission calculations for every supported activity
 * category: transportation, food, energy, and shopping.
 */
class CarbonCalculator {
  /** kg CO₂e for a given transport mode and distance in km. */
  calculateTransportation(mode: TransportationMode, distance: number): number {
    if (distance < 0) return 0;
    return EMISSION_FACTORS.transportation[mode] * distance;
  }

  /** kg CO₂e for a given food type and quantity in kg / servings. */
  calculateFood(type: FoodType, quantity: number): number {
    if (quantity < 0) return 0;
    return EMISSION_FACTORS.food[type] * quantity;
  }

  /** kg CO₂e for a given energy source and consumption in kWh. */
  calculateEnergy(source: EnergySource, consumption: number): number {
    if (consumption < 0) return 0;
    return EMISSION_FACTORS.energy[source] * consumption;
  }

  /** kg CO₂e for a shopping category and item count. */
  calculateShopping(category: ShoppingCategory, quantity: number): number {
    if (quantity < 0) return 0;
    return EMISSION_FACTORS.shopping[category] * quantity;
  }

  /**
   * Generic dispatcher — resolves the correct calculator method from
   * the activity's `category` field.
   */
  calculateActivity(
    category: ActivityCategory,
    details: ActivityDetails
  ): number {
    switch (category) {
      case 'transportation': {
        const d = details as { mode: TransportationMode; distance: number };
        return this.calculateTransportation(d.mode, d.distance);
      }
      case 'food': {
        const d = details as { type: FoodType; quantity: number };
        return this.calculateFood(d.type, d.quantity);
      }
      case 'energy': {
        const d = details as { source: EnergySource; consumption: number };
        return this.calculateEnergy(d.source, d.consumption);
      }
      case 'shopping': {
        const d = details as { category: ShoppingCategory; quantity: number };
        return this.calculateShopping(d.category, d.quantity);
      }
      default:
        return 0;
    }
  }

  /** Human-readable string with 2 decimal places. */
  formatEmissions(emissions: number): string {
    return emissions.toFixed(2);
  }

  /** Positive delta between a baseline and actual emissions. */
  calculateCarbonSaved(
    actualEmissions: number,
    baselineEmissions: number
  ): number {
    return Math.max(0, baselineEmissions - actualEmissions);
  }

  /** Simple linear projection. */
  projectEmissions(dailyAverage: number, days: number): number {
    return dailyAverage * days;
  }
}

export const carbonCalculator = new CarbonCalculator();
