/**
 * Google Maps Service — Finds eco-friendly places near the user.
 *
 * Wraps the Google Maps Places API (New) to locate EV charging
 * stations, bike rentals, recycling centres, transit stations,
 * eco-stores, and farmers' markets.
 *
 * Falls back to curated sample data when the API key is missing.
 *
 * @module services/maps
 */

import type { EcoPlace, Coordinates, PlaceType } from '../../types';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';
const isMapsConfigured =
  !!MAPS_API_KEY && !MAPS_API_KEY.startsWith('demo');

/** Maps internal place type to a Google Places `type` string. */
const PLACE_TYPE_MAP: Record<PlaceType, string> = {
  ev_charging: 'electric_vehicle_charging_station',
  bike_rental: 'bicycle_store',
  recycling_center: 'recycling_center',
  transit_station: 'transit_station',
  eco_store: 'organic_store',
  farmers_market: 'farmers_market',
};

/** Sample places returned when the API is unavailable. */
const FALLBACK_PLACES: EcoPlace[] = [
  {
    id: 'fb-1',
    name: 'GreenCharge EV Station',
    type: 'ev_charging',
    location: { lat: 28.6139, lng: 77.209 },
    address: 'Connaught Place, New Delhi',
    distance: 1200,
  },
  {
    id: 'fb-2',
    name: 'City Bike Share Hub',
    type: 'bike_rental',
    location: { lat: 28.6129, lng: 77.2295 },
    address: 'India Gate, New Delhi',
    distance: 2500,
  },
  {
    id: 'fb-3',
    name: 'Delhi Recycling Centre',
    type: 'recycling_center',
    location: { lat: 28.6353, lng: 77.225 },
    address: 'Karol Bagh, New Delhi',
    distance: 3800,
  },
  {
    id: 'fb-4',
    name: 'Metro Transit Hub',
    type: 'transit_station',
    location: { lat: 28.6328, lng: 77.2197 },
    address: 'Rajiv Chowk Metro, New Delhi',
    distance: 500,
  },
  {
    id: 'fb-5',
    name: 'Organic Bazaar',
    type: 'farmers_market',
    location: { lat: 28.5733, lng: 77.249 },
    address: 'Sarojini Nagar, New Delhi',
    distance: 5200,
  },
];

/**
 * Search for eco-friendly places near a given location.
 *
 * @param location - User's current GPS coordinates.
 * @param type     - The eco-place category to search for.
 * @param radius   - Search radius in metres (default 5 000 m).
 * @returns Array of matching {@link EcoPlace} results.
 */
export async function searchEcoPlaces(
  location: Coordinates,
  type: PlaceType,
  radius = 5000
): Promise<EcoPlace[]> {
  if (!isMapsConfigured) {
    return FALLBACK_PLACES.filter((p) => p.type === type);
  }

  try {
    const url = new URL(
      'https://places.googleapis.com/v1/places:searchNearby'
    );

    const body = {
      includedTypes: [PLACE_TYPE_MAP[type]],
      maxResultCount: 10,
      locationRestriction: {
        circle: {
          center: { latitude: location.lat, longitude: location.lng },
          radius,
        },
      },
    };

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': MAPS_API_KEY,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.location',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      console.warn('[EcoStep] Maps API error:', response.status);
      return FALLBACK_PLACES.filter((p) => p.type === type);
    }

    const data = await response.json();
    const places = data.places ?? [];

    return places.map(
      (
        place: {
          id: string;
          displayName?: { text?: string };
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
        },
        index: number
      ): EcoPlace => ({
        id: place.id ?? `place-${index}`,
        name: place.displayName?.text ?? 'Eco Place',
        type,
        location: {
          lat: place.location?.latitude ?? location.lat,
          lng: place.location?.longitude ?? location.lng,
        },
        address: place.formattedAddress ?? '',
        distance: calculateDistance(location, {
          lat: place.location?.latitude ?? location.lat,
          lng: place.location?.longitude ?? location.lng,
        }),
      })
    );
  } catch (error: unknown) {
    console.warn('[EcoStep] Maps search failed, using fallback:', error);
    return FALLBACK_PLACES.filter((p) => p.type === type);
  }
}

/** Return all fallback eco-places (for demo / no-API mode). */
export function getAllFallbackPlaces(): EcoPlace[] {
  return FALLBACK_PLACES;
}

/**
 * Haversine distance between two coordinates (in metres).
 * Used to compute the `distance` field on each result.
 */
function calculateDistance(a: Coordinates, b: Coordinates): number {
  const R = 6_371_000; // Earth radius in metres
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) *
      Math.cos(toRad(b.lat)) *
      Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export { FALLBACK_PLACES };
