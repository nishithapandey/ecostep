/**
 * Track Page — Log carbon-emitting activities.
 *
 * Multi-category form for transportation, food, energy, and shopping.
 * Includes recent activity list with delete capability.
 *
 * Accessibility: all form controls have labels, ARIA live region
 * for status feedback, focus management after submission.
 *
 * @module pages/TrackPage
 */

import { useState, useMemo, useCallback } from 'react';
import { useActivities } from '../hooks/useActivities';
import type {
  ActivityCategory,
  TransportationMode,
  FoodType,
  EnergySource,
  ShoppingCategory,
} from '../types';

// ── Option data ────────────────────────────────────────────────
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

const CATEGORY_ICONS: Record<ActivityCategory, string> = {
  transportation: '🚗',
  food: '🍽️',
  energy: '⚡',
  shopping: '🛒',
};

// ── Component ──────────────────────────────────────────────────

export default function TrackPage() {
  const { activities, logActivity, deleteActivity } = useActivities();

  const [category, setCategory] = useState<ActivityCategory>('transportation');
  const [subType, setSubType] = useState<string>('car');
  const [amount, setAmount] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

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
      if (Number.isNaN(numAmount) || numAmount <= 0) {
        setStatusMsg('Please enter a valid positive number');
        setTimeout(() => setStatusMsg(''), 3000);
        return;
      }

      const emissions = logActivity(category, subType, numAmount);
      setAmount('');
      setStatusMsg(`✅ Logged ${emissions.toFixed(2)} kg CO₂ for ${subType}`);
      setTimeout(() => setStatusMsg(''), 4000);
    },
    [amount, category, subType, logActivity]
  );

  const subTypeOptions = useMemo(() => {
    switch (category) {
      case 'transportation': return TRANSPORT_MODES;
      case 'food': return FOOD_TYPES;
      case 'energy': return ENERGY_SOURCES;
      case 'shopping': return SHOPPING_CATEGORIES;
    }
  }, [category]);

  const amountLabel = useMemo(() => {
    switch (category) {
      case 'transportation': return 'Distance (km)';
      case 'food': return 'Quantity (kg)';
      case 'energy': return 'Consumption (kWh)';
      case 'shopping': return 'Number of Items';
    }
  }, [category]);

  const reversedActivities = useMemo(() => [...activities].reverse(), [activities]);

  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Track Activity</h2>
        <p className="text-slate-500 text-sm mt-1">
          Log your daily activities to track your carbon footprint
        </p>
      </div>

      {/* Live region for screen readers */}
      <div aria-live="polite" aria-atomic="true" className="sr-only" role="status">
        {statusMsg}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Activity Form ────────────────────────────────── */}
        <section
          aria-labelledby="form-heading"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
        >
          <h3 id="form-heading" className="text-lg font-bold text-slate-800 mb-4">
            Log New Activity
          </h3>

          {statusMsg && (
            <div
              role="alert"
              className={`mb-4 p-3 rounded-lg text-sm font-medium border ${
                statusMsg.startsWith('✅')
                  ? 'bg-primary-50 text-primary-700 border-primary-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="track-category" className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                id="track-category"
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

            <div>
              <label htmlFor="track-subtype" className="block text-sm font-medium text-slate-700 mb-1">
                Type
              </label>
              <select
                id="track-subtype"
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

            <div>
              <label htmlFor="track-amount" className="block text-sm font-medium text-slate-700 mb-1">
                {amountLabel}
              </label>
              <input
                id="track-amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0.1"
                step="0.1"
                required
                aria-required="true"
                aria-describedby="amount-hint"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 text-slate-800"
                placeholder="e.g., 10"
              />
              <p id="amount-hint" className="text-xs text-slate-400 mt-1">
                Enter a positive number
              </p>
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

        {/* ── Recent Activities ────────────────────────────── */}
        <section
          aria-labelledby="recent-heading"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
        >
          <h3 id="recent-heading" className="text-lg font-bold text-slate-800 mb-4">
            Recent Activities ({activities.length})
          </h3>

          {reversedActivities.length === 0 ? (
            <p className="text-slate-400 text-center py-8">
              No activities logged yet. Use the form to log your first activity!
            </p>
          ) : (
            <ul
              className="space-y-3 max-h-96 overflow-y-auto"
              aria-label="List of recent activities"
            >
              {reversedActivities.slice(0, 20).map((activity) => (
                <li
                  key={activity.id}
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
                    onClick={() => deleteActivity(activity.id)}
                    aria-label={`Delete ${activity.activityType} activity`}
                    className="text-red-500 hover:text-red-700 text-sm font-medium px-2 py-1 rounded-md hover:bg-red-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
