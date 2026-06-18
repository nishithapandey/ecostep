/**
 * EcoStep — Centralized TypeScript type definitions.
 *
 * All date/time fields use ISO-8601 strings so the type layer is
 * independent of any persistence backend (Firebase, localStorage, etc.).
 *
 * @module types
 */

// ── Badge Types ───────────────────────────────────────────────
export type BadgeType =
  | 'first_steps'
  | 'streak_keeper'
  | 'challenge_champion'
  | 'carbon_warrior';

// ── Activity Categories ───────────────────────────────────────
export type ActivityCategory =
  | 'transportation'
  | 'food'
  | 'energy'
  | 'shopping';

export type TransportationMode =
  | 'car'
  | 'bus'
  | 'train'
  | 'plane'
  | 'bicycle'
  | 'walking';

export type FoodType =
  | 'beef'
  | 'poultry'
  | 'fish'
  | 'vegetables'
  | 'dairy';

export type EnergySource =
  | 'electricity'
  | 'natural_gas'
  | 'renewable';

export type ShoppingCategory =
  | 'clothing'
  | 'electronics'
  | 'household_goods';

// ── Activity Detail Interfaces ────────────────────────────────
export interface TransportationDetails {
  mode: TransportationMode;
  distance: number; // kilometres
}

export interface FoodDetails {
  type: FoodType;
  quantity: number; // servings or kg
}

export interface EnergyDetails {
  source: EnergySource;
  consumption: number; // kWh
}

export interface ShoppingDetails {
  category: ShoppingCategory;
  quantity: number; // items
}

export type ActivityDetails =
  | TransportationDetails
  | FoodDetails
  | EnergyDetails
  | ShoppingDetails;

// ── Activity Interface ────────────────────────────────────────
export interface Activity {
  id: string;
  userId: string;
  category: ActivityCategory;
  activityType: string;
  details: ActivityDetails;
  emissions: number; // kg CO₂e
  timestamp: string; // ISO-8601
  createdAt: string; // ISO-8601
}

// ── User Profile ──────────────────────────────────────────────
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  sustainabilityScore: number; // 0-100
  totalCO2Saved: number; // kg CO₂
  totalPoints: number;
  level: number;
  activityStreak: number;
  lastActivityDate: string | null; // ISO-8601
  badges: BadgeType[];
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

// ── Challenges ────────────────────────────────────────────────
export type ChallengeType =
  | 'meat_free_week'
  | 'walk_10km'
  | 'no_plastic'
  | 'public_transport_month';

export interface ChallengeGoal {
  metric: string;
  target: number;
  unit: string;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  type: ChallengeType;
  goal: ChallengeGoal;
  startDate: string; // ISO-8601
  endDate: string;   // ISO-8601
  active: boolean;
}

export interface ChallengeParticipant {
  challengeId: string;
  userId: string;
  progress: number; // 0-100
  completed: boolean;
  joinedAt: string;      // ISO-8601
  completedAt?: string;  // ISO-8601
}

// ── Emission Breakdown ────────────────────────────────────────
export interface EmissionBreakdown {
  transportation: number;
  food: number;
  energy: number;
  shopping: number;
  total: number;
}

// ── Gemini Insight ────────────────────────────────────────────
export interface GeminiInsight {
  category: string;
  recommendation: string;
  estimatedReduction: number; // kg CO₂e
  priority: 'high' | 'medium' | 'low';
}

// ── Map / Eco-Places ──────────────────────────────────────────
export type PlaceType =
  | 'ev_charging'
  | 'bike_rental'
  | 'recycling_center'
  | 'transit_station'
  | 'eco_store'
  | 'farmers_market';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface EcoPlace {
  id: string;
  name: string;
  type: PlaceType;
  location: Coordinates;
  address: string;
  distance: number; // metres from user
}
