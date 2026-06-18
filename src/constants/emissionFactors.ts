// Emission factors based on IPCC, EPA, and DEFRA standards
// All values in kg CO₂e per unit

export interface EmissionFactors {
  transportation: {
    car: number;
    bus: number;
    train: number;
    plane: number;
    bicycle: number;
    walking: number;
  };
  food: {
    beef: number;
    poultry: number;
    fish: number;
    vegetables: number;
    dairy: number;
  };
  energy: {
    electricity: number;
    natural_gas: number;
    renewable: number;
  };
  shopping: {
    clothing: number;
    electronics: number;
    household_goods: number;
  };
}

export const EMISSION_FACTORS: EmissionFactors = {
  transportation: {
    car: 0.192, // kg CO₂e per km - Average gasoline car
    bus: 0.089, // kg CO₂e per km - Public bus
    train: 0.041, // kg CO₂e per km - Electric train
    plane: 0.255, // kg CO₂e per km - Commercial flight
    bicycle: 0.0, // Zero emissions
    walking: 0.0, // Zero emissions
  },
  food: {
    beef: 27.0, // kg CO₂e per kg - High impact
    poultry: 6.9, // kg CO₂e per kg - Medium impact
    fish: 5.1, // kg CO₂e per kg - Medium impact
    vegetables: 2.0, // kg CO₂e per kg - Low impact
    dairy: 1.9, // kg CO₂e per kg - Low impact
  },
  energy: {
    electricity: 0.475, // kg CO₂e per kWh - Grid average
    natural_gas: 0.185, // kg CO₂e per kWh - Direct combustion
    renewable: 0.0, // Solar/wind - Zero emissions
  },
  shopping: {
    clothing: 6.5, // kg CO₂e per item
    electronics: 100.0, // kg CO₂e per item
    household_goods: 3.5, // kg CO₂e per item
  },
};
