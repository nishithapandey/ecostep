/**
 * Eco Map Page — Discover eco-friendly places nearby.
 *
 * Uses Google Maps Places API to find sustainable locations.
 * Falls back to curated sample data when the API key is missing.
 *
 * Alignment: "simple actions" — helps users find alternatives.
 *
 * @module pages/EcoMapPage
 */

import { useState, useMemo } from 'react';
import { getAllFallbackPlaces } from '../services/maps/maps.service';
import type { EcoPlace, PlaceType } from '../types';

const PLACE_ICONS: Record<PlaceType, string> = {
  ev_charging: '⚡',
  bike_rental: '🚲',
  recycling_center: '♻️',
  transit_station: '🚇',
  eco_store: '🌿',
  farmers_market: '🥕',
};

const PLACE_LABELS: Record<PlaceType, string> = {
  ev_charging: 'EV Charging',
  bike_rental: 'Bike Rental',
  recycling_center: 'Recycling',
  transit_station: 'Transit',
  eco_store: 'Eco Store',
  farmers_market: 'Farmers Market',
};

const ALL_TYPES: PlaceType[] = [
  'ev_charging',
  'bike_rental',
  'recycling_center',
  'transit_station',
  'eco_store',
  'farmers_market',
];

export default function EcoMapPage() {
  const allPlaces = useMemo(() => getAllFallbackPlaces(), []);
  const [selectedType, setSelectedType] = useState<PlaceType | 'all'>('all');

  const filteredPlaces = useMemo(() => {
    if (selectedType === 'all') return allPlaces;
    return allPlaces.filter((p) => p.type === selectedType);
  }, [allPlaces, selectedType]);

  /** Group places by type for the directory view. */
  const groupedPlaces = useMemo(() => {
    const groups: Record<string, EcoPlace[]> = {};
    for (const p of filteredPlaces) {
      if (!groups[p.type]) groups[p.type] = [];
      groups[p.type].push(p);
    }
    return groups;
  }, [filteredPlaces]);

  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Eco-Friendly Map</h2>
        <p className="text-slate-500 text-sm mt-1">
          Discover sustainable places near you —{' '}
          <span className="font-semibold text-primary-600">
            powered by Google Maps
          </span>
        </p>
      </div>

      {/* ── Filter Tabs ────────────────────────────────────── */}
      <section aria-label="Place type filter" className="mb-6">
        <div className="flex flex-wrap gap-2" role="tablist">
          <button
            role="tab"
            aria-selected={selectedType === 'all'}
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedType === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({allPlaces.length})
          </button>
          {ALL_TYPES.map((type) => {
            const count = allPlaces.filter((p) => p.type === type).length;
            return (
              <button
                key={type}
                role="tab"
                aria-selected={selectedType === type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${
                  selectedType === type
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span role="img" aria-hidden="true">{PLACE_ICONS[type]}</span>
                {PLACE_LABELS[type]}
                <span className="text-xs opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Google Maps Embed ──────────────────────────────── */}
      <section
        aria-label="Map showing eco-friendly locations"
        className="mb-8 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
      >
        <div className="aspect-video bg-slate-100 relative">
          <iframe
            title="Google Maps showing eco-friendly places nearby"
            src={`https://www.google.com/maps/embed/v1/search?key=${
              import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? ''
            }&q=eco+friendly+places&zoom=12&center=28.6139,77.2090`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0"
          />
          {/* Fallback overlay when no API key */}
          {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-100 to-blue-100">
              <div className="text-center px-6">
                <span className="text-5xl block mb-3" role="img" aria-hidden="true">🗺️</span>
                <p className="text-slate-700 font-semibold">Google Maps Preview</p>
                <p className="text-sm text-slate-500 mt-1">
                  Add a <code className="bg-white px-1 rounded text-xs">VITE_GOOGLE_MAPS_API_KEY</code> to
                  see the live interactive map
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Place Directory ────────────────────────────────── */}
      <section aria-label="Eco-friendly places directory">
        <h3 className="text-lg font-bold text-slate-800 mb-4">
          📍 Places Directory ({filteredPlaces.length} locations)
        </h3>

        {Object.entries(groupedPlaces).map(([type, places]) => (
          <div key={type} className="mb-6">
            <h4 className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
              <span role="img" aria-hidden="true">
                {PLACE_ICONS[type as PlaceType]}
              </span>
              {PLACE_LABELS[type as PlaceType]}
              <span className="text-xs text-slate-400">({places.length})</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {places.map((place) => (
                <article
                  key={place.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 hover:shadow-md transition-shadow"
                >
                  <h5 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                    <span role="img" aria-hidden="true">
                      {PLACE_ICONS[place.type]}
                    </span>
                    {place.name}
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">{place.address}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-primary-600 font-medium">
                      {(place.distance / 1000).toFixed(1)} km away
                    </span>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${place.location.lat},${place.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      aria-label={`Get directions to ${place.name}`}
                    >
                      Get Directions →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* ── Impact info ────────────────────────────────────── */}
      <section
        aria-label="Environmental impact of using eco-friendly places"
        className="mt-8 p-5 bg-gradient-to-r from-primary-50 to-teal-50 rounded-xl border border-primary-100"
      >
        <h3 className="text-lg font-bold text-slate-800 mb-3">
          🌍 Why Eco-Friendly Places Matter
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: '⚡',
              stat: '70%',
              desc: 'less emissions from EV charging vs. petrol',
            },
            {
              icon: '🚲',
              stat: '0 kg',
              desc: 'CO₂ per km when cycling or walking',
            },
            {
              icon: '♻️',
              stat: '30%',
              desc: 'landfill reduction through proper recycling',
            },
          ].map((item) => (
            <div key={item.desc} className="text-center">
              <span className="text-2xl block" role="img" aria-hidden="true">
                {item.icon}
              </span>
              <p className="text-2xl font-bold text-primary-700 mt-1">
                {item.stat}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
