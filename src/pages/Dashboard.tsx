/**
 * Dashboard — Main application page.
 *
 * Renders:
 * 1. Stats overview cards (today / week / total / activity count)
 * 2. Multi-category activity logging form (transportation, food, energy, shopping)
 * 3. Recent activity list with delete
 * 4. Emission breakdown by category (Recharts)
 * 5. Gemini AI sustainability tips
 * 6. Eco-friendly places from Google Maps
 *
 * Accessibility: ARIA labels, live regions, focus management,
 *                keyboard navigation, semantic HTML.
 *
 * @module pages/Dashboard
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  storageService,
  type StoredActivity,
} from '../services/storage.service';
import { carbonCalculator } from '../services/calculator/carbon.calculator';
import { getGeminiInsights, FALLBACK_INSIGHTS } from '../services/gemini/gemini.service';
import { getAllFallbackPlaces } from '../services/maps/maps.service';
import type {
  ActivityCategory,
  TransportationMode,
  FoodType,
  EnergySource,
  ShoppingCategory,
  GeminiInsight,
  EcoPlace,
} from '../types';

// ── Constants ──────────────────────────────────────────────────

const TRANSPORT_MODES: { value: TransportationMode; label: string; icon: string }[] = [
  { value: 'car', label: 'Car', icon: '🚗' },
  { value: 'bus', label: 'Bus', icon: '🚌' },
  { value: 'train', label: 'Train', icon: '🚂' },
  { value: 'plane', label: 'Plane', icon: '✈️' },
  { value: 'bicycle', label: 'Bicycle', icon: '🚴' },
  { value: 'walking', label: 'Walking', icon: '🚶' },
];

const FOOD_TYPES: { value: FoodType; label: string; icon: string }[] = [
  { value: 'beef', label: 'Beef', icon: '🥩' },
  { value: 'poultry', label: 'Poultry', icon: '🍗' },
  { value: 'fish', label: 'Fish', icon: '🐟' },
  { value: 'vegetables', label: 'Vegetables', icon: '🥦' },
  { value: 'dairy', label: 'Dairy', icon: '🧀' },
];

const ENERGY_SOURCES: { value: EnergySource; label: string; icon: string }[] = [
  { value: 'electricity', label: 'Electricity', icon: '⚡' },
  { value: 'natural_gas', label: 'Natural Gas', icon: '🔥' },
  { value: 'renewable', label: 'Renewable', icon: '☀️' },
];

const SHOPPING_CATEGORIES: { value: ShoppingCategory; label: string; icon: string }[] = [
  { value: 'clothing', label: 'Clothing', icon: '👕' },
  { value: 'electronics', label: 'Electronics', icon: '💻' },
  { value: 'household_goods', label: 'Household', icon: '🏠' },
];

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#a855f7', '#14b8a6'];

const CATEGORY_ICONS: Record<ActivityCategory, string> = {
  transportation: '🚗',
  food: '🍽️',
  energy: '⚡',
  shopping: '🛒',
};

const PLACE_ICONS: Record<string, string> = {
  ev_charging: '⚡',
  bike_rental: '🚲',
  recycling_center: '♻️',
  transit_station: '🚇',
  eco_store: '🌿',
  farmers_market: '🥕',
};

// ── Component ──────────────────────────────────────────────────

export default function Dashboard() {
  // State
  const [activities, setActivities] = useState<StoredActivity[]>(
    storageService.getActivities
      ? storageService.getActivities()
      : []
  );
  const [category, setCategory] = useState<ActivityCategory>('transportation');
  const [subType, setSubType] = useState<string>('car');
  const [amount, setAmount] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [insights, setInsights] = useState<GeminiInsight[]>(FALLBACK_INSIGHTS);
  const [ecoPlaces] = useState<EcoPlace[]>(getAllFallbackPlaces());

  // ── Fetch Gemini insights on mount ────────────────────────
  useEffect(() => {
    const breakdown = {
      transportation: activities
        .filter((a) => a.category === 'transportation')
        .reduce((s, a) => s + a.emissions, 0),
      food: activities
        .filter((a) => a.category === 'food')
        .reduce((s, a) => s + a.emissions, 0),
      energy: activities
        .filter((a) => a.category === 'energy')
        .reduce((s, a) => s + a.emissions, 0),
      shopping: activities
        .filter((a) => a.category === 'shopping')
        .reduce((s, a) => s + a.emissions, 0),
      total: activities.reduce((s, a) => s + a.emissions, 0),
    };

    getGeminiInsights(breakdown).then(setInsights).catch(() => {
      setInsights(FALLBACK_INSIGHTS);
    });
  }, [activities]);

  // ── Computed stats ────────────────────────────────────────
  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    let today = 0;
    let week = 0;
    let total = 0;

    for (const a of activities) {
      const date = new Date(a.timestamp);
      total += a.emissions;
      if (date.toDateString() === todayStr) today += a.emissions;
      if (date >= weekAgo) week += a.emissions;
    }

    return { today, week, total, count: activities.length };
  }, [activities]);

  // ── Pie-chart data ────────────────────────────────────────
  const pieData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of activities) {
      map[a.category] = (map[a.category] ?? 0) + a.emissions;
    }
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value: +value.toFixed(2) }));
  }, [activities]);

  // ── Handlers ──────────────────────────────────────────────
  const resetSubType = useCallback((cat: ActivityCategory) => {
    const defaults: Record<ActivityCategory, string> = {
      transportation: 'car',
      food: 'beef',
      energy: 'electricity',
      shopping: 'clothing',
    };
    setSubType(defaults[cat]);
  }, []);

  const handleCategoryChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const cat = e.target.value as ActivityCategory;
      setCategory(cat);
      resetSubType(cat);
    },
    [resetSubType]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const numAmount = parseFloat(amount);
      if (Number.isNaN(numAmount) || numAmount <= 0) return;

      let details: Record<string, unknown>;
      let emissions: number;

      switch (category) {
        case 'transportation':
          details = { mode: subType, distance: numAmount };
          emissions = carbonCalculator.calculateTransportation(
            subType as TransportationMode,
            numAmount
          );
          break;
        case 'food':
          details = { type: subType, quantity: numAmount };
          emissions = carbonCalculator.calculateFood(
            subType as FoodType,
            numAmount
          );
          break;
        case 'energy':
          details = { source: subType, consumption: numAmount };
          emissions = carbonCalculator.calculateEnergy(
            subType as EnergySource,
            numAmount
          );
          break;
        case 'shopping':
          details = { category: subType, quantity: numAmount };
          emissions = carbonCalculator.calculateShopping(
            subType as ShoppingCategory,
            numAmount
          );
          break;
        default:
          return;
      }

      storageService.addActivity({
        category,
        activityType: subType,
        details: details as never,
        emissions,
      });

      setActivities([...storageService.getActivities()]);
      setAmount('');
      setStatusMsg(
        `Logged ${emissions.toFixed(2)} kg CO₂ for ${subType}`
      );
      setTimeout(() => setStatusMsg(''), 4000);
    },
    [amount, category, subType]
  );

  const handleDelete = useCallback((id: string) => {
    storageService.deleteActivity(id);
    setActivities([...storageService.getActivities()]);
    setStatusMsg('Activity deleted');
    setTimeout(() => setStatusMsg(''), 3000);
  }, []);

  // ── Sub-type options based on selected category ───────────
  const subTypeOptions = useMemo(() => {
    switch (category) {
      case 'transportation':
        return TRANSPORT_MODES;
      case 'food':
        return FOOD_TYPES;
      case 'energy':
        return ENERGY_SOURCES;
      case 'shopping':
        return SHOPPING_CATEGORIES;
    }
  }, [category]);

  const amountLabel = useMemo(() => {
    switch (category) {
      case 'transportation':
        return 'Distance (km)';
      case 'food':
        return 'Quantity (kg)';
      case 'energy':
        return 'Consumption (kWh)';
      case 'shopping':
        return 'Items';
    }
  }, [category]);

  // ── Reversed list (memoised) ──────────────────────────────
  const reversedActivities = useMemo(
    () => [...activities].reverse(),
    [activities]
  );

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Skip link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-primary-700 text-white py-6 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <span className="text-3xl" role="img" aria-hidden="true">
            🌱
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              EcoStep Carbon Tracker
            </h1>
            <p className="text-primary-200 text-sm mt-0.5">
              Track · Reduce · Sustain — Powered by Google Services
            </p>
          </div>
        </div>
      </header>

      {/* Live region for screen readers */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        role="status"
      >
        {statusMsg}
      </div>

      <main id="main-content" className="max-w-7xl mx-auto px-4 py-8">
        {/* ── Stats Cards ──────────────────────────────────── */}
        <section aria-labelledby="stats-heading" className="mb-8">
          <h2 id="stats-heading" className="sr-only">
            Emission Statistics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                id: 'stat-today',
                label: 'Today',
                value: stats.today.toFixed(2),
                unit: 'kg CO₂',
                color: 'text-primary-600',
              },
              {
                id: 'stat-week',
                label: 'This Week',
                value: stats.week.toFixed(2),
                unit: 'kg CO₂',
                color: 'text-blue-600',
              },
              {
                id: 'stat-total',
                label: 'Total',
                value: stats.total.toFixed(2),
                unit: 'kg CO₂',
                color: 'text-slate-800',
              },
              {
                id: 'stat-count',
                label: 'Activities',
                value: String(stats.count),
                unit: 'logged',
                color: 'text-primary-600',
              },
            ].map((s) => (
              <div
                key={s.id}
                id={s.id}
                className="bg-white p-5 rounded-xl shadow-sm border border-slate-200"
                role="group"
                aria-label={`${s.label}: ${s.value} ${s.unit}`}
              >
                <h3 className="text-slate-500 text-sm font-medium">
                  {s.label}
                </h3>
                <p className={`text-3xl font-bold mt-1 ${s.color}`}>
                  {s.value}
                </p>
                <p className="text-slate-400 text-sm">{s.unit}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* ── Activity Log Form ────────────────────────────── */}
          <section
            aria-labelledby="log-heading"
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
          >
            <h2
              id="log-heading"
              className="text-xl font-bold text-slate-800 mb-4"
            >
              Log Activity
            </h2>

            {/* Visible status message */}
            {statusMsg && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-lg bg-primary-50 text-primary-700 text-sm font-medium border border-primary-200"
              >
                {statusMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Category */}
              <div>
                <label
                  htmlFor="activity-category"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Category
                </label>
                <select
                  id="activity-category"
                  value={category}
                  onChange={handleCategoryChange}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 bg-white text-slate-800"
                >
                  <option value="transportation">🚗 Transportation</option>
                  <option value="food">🍽️ Food</option>
                  <option value="energy">⚡ Energy</option>
                  <option value="shopping">🛒 Shopping</option>
                </select>
              </div>

              {/* Sub-type */}
              <div>
                <label
                  htmlFor="activity-subtype"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Type
                </label>
                <select
                  id="activity-subtype"
                  value={subType}
                  onChange={(e) => setSubType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 bg-white text-slate-800"
                >
                  {subTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.icon} {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label
                  htmlFor="activity-amount"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  {amountLabel}
                </label>
                <input
                  id="activity-amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="0.1"
                  step="0.1"
                  required
                  aria-required="true"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 text-slate-800"
                  placeholder="e.g., 10"
                />
              </div>

              <button
                id="log-activity-btn"
                type="submit"
                className="w-full bg-primary-600 text-white py-2.5 px-4 rounded-lg hover:bg-primary-700 transition-colors font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                Log Activity
              </button>
            </form>
          </section>

          {/* ── Recent Activities ─────────────────────────────── */}
          <section
            aria-labelledby="recent-heading"
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
          >
            <h2
              id="recent-heading"
              className="text-xl font-bold text-slate-800 mb-4"
            >
              Recent Activities
            </h2>
            {reversedActivities.length === 0 ? (
              <p className="text-slate-400 text-center py-8">
                No activities yet. Log your first activity!
              </p>
            ) : (
              <div
                className="space-y-3 max-h-96 overflow-y-auto"
                role="list"
                aria-label="Recent logged activities"
              >
                {reversedActivities.map((activity) => (
                  <div
                    key={activity.id}
                    role="listitem"
                    className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100"
                  >
                    <div className="min-w-0">
                      <p className="font-medium capitalize text-slate-800 flex items-center gap-1.5">
                        <span role="img" aria-hidden="true">
                          {CATEGORY_ICONS[activity.category] ?? '📦'}
                        </span>
                        {activity.activityType}
                      </p>
                      <p className="text-sm text-slate-500">
                        {activity.emissions.toFixed(2)} kg CO₂
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(activity.id)}
                      aria-label={`Delete ${activity.activityType} activity`}
                      className="text-red-500 hover:text-red-700 text-sm font-medium px-2 py-1 rounded-md hover:bg-red-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* ── Emission Breakdown Chart ──────────────────────── */}
          <section
            aria-labelledby="chart-heading"
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
          >
            <h2
              id="chart-heading"
              className="text-xl font-bold text-slate-800 mb-4"
            >
              📊 Emission Breakdown
            </h2>
            {pieData.length === 0 ? (
              <p className="text-slate-400 text-center py-8">
                Log activities to see your emission breakdown.
              </p>
            ) : (
              <div aria-label="Pie chart showing emission categories" role="img">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, value }) =>
                        `${name}: ${value} kg`
                      }
                    >
                      {pieData.map((_, i) => (
                        <Cell
                          key={`cell-${i}`}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [
                        `${value} kg CO₂`,
                        'Emissions',
                      ]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* ── Gemini AI Insights ────────────────────────────── */}
          <section
            aria-labelledby="gemini-heading"
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
          >
            <h2
              id="gemini-heading"
              className="text-xl font-bold text-slate-800 mb-4"
            >
              ✨ AI Sustainability Tips
              <span className="text-xs font-normal text-slate-400 ml-2">
                Powered by Google Gemini
              </span>
            </h2>
            <div className="space-y-3" role="list" aria-label="AI tips">
              {insights.slice(0, 3).map((tip, i) => (
                <div
                  key={i}
                  role="listitem"
                  className="p-4 rounded-lg border border-slate-100 bg-slate-50"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        tip.priority === 'high'
                          ? 'bg-red-100 text-red-700'
                          : tip.priority === 'medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {tip.priority}
                    </span>
                    <span className="text-xs text-slate-400 capitalize">
                      {tip.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {tip.recommendation}
                  </p>
                  <p className="text-xs text-primary-600 font-medium mt-2">
                    Potential reduction: {tip.estimatedReduction} kg CO₂/week
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* ── Eco-Friendly Places (Google Maps) ──────────────── */}
        <section
          aria-labelledby="places-heading"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8"
        >
          <h2
            id="places-heading"
            className="text-xl font-bold text-slate-800 mb-4"
          >
            📍 Eco-Friendly Places Nearby
            <span className="text-xs font-normal text-slate-400 ml-2">
              Powered by Google Maps
            </span>
          </h2>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            role="list"
            aria-label="Eco-friendly places"
          >
            {ecoPlaces.map((place) => (
              <div
                key={place.id}
                role="listitem"
                className="p-4 rounded-lg border border-slate-100 bg-slate-50 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-lg"
                    role="img"
                    aria-hidden="true"
                  >
                    {PLACE_ICONS[place.type] ?? '📍'}
                  </span>
                  <h3 className="font-semibold text-slate-800 text-sm">
                    {place.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-500">{place.address}</p>
                <p className="text-xs text-primary-600 font-medium mt-1">
                  {(place.distance / 1000).toFixed(1)} km away
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>
            EcoStep Carbon Tracker • Built with React, TypeScript &
            Google Services (Firebase · Gemini AI · Maps)
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Emission factors sourced from IPCC, EPA & DEFRA standards
          </p>
        </div>
      </footer>
    </div>
  );
}
