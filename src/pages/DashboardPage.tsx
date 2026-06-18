/**
 * Dashboard Page — Overview of carbon footprint statistics.
 *
 * Problem Statement Alignment:
 * - **Understand**: Stats, charts, carbon equivalents, global comparison
 * - **Track**: Activity count, weekly trend
 * - **Reduce**: Links to AI insights, weekly goal progress
 * - **Simple actions**: Quick action cards
 *
 * @module pages/DashboardPage
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useActivities } from '../hooks/useActivities';
import {
  CATEGORY_LABELS,
  GLOBAL_AVG_DAILY_KG,
  carbonEquivalents,
} from '../constants/ui.constants';

/** Chart colour palette. */
const PIE_COLORS = ['#3b82f6', '#f59e0b', '#a855f7', '#14b8a6'] as const;

/** Weekly reduction goal in kg CO₂. */
const WEEKLY_GOAL_KG = 50;

export default function DashboardPage() {
  const { activities, stats, categoryTotals } = useActivities();

  /** Daily emissions for the last 7 days, for the bar chart. */
  const dailyEmissions = useMemo(() => {
    const days: { day: string; emissions: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 86_400_000);
      const dateStr = date.toDateString();
      const label = date.toLocaleDateString('en-US', { weekday: 'short' });
      const total = activities
        .filter((a) => new Date(a.timestamp).toDateString() === dateStr)
        .reduce((sum, a) => sum + a.emissions, 0);
      days.push({ day: label, emissions: +total.toFixed(2) });
    }
    return days;
  }, [activities]);

  /** Average daily emissions. */
  const avgDaily = useMemo(() => {
    if (activities.length === 0) return 0;
    const days = new Set(
      activities.map((a) => new Date(a.timestamp).toDateString())
    ).size;
    return days > 0 ? stats.total / days : 0;
  }, [activities, stats.total]);

  /** Carbon equivalents for total emissions. */
  const equivalents = useMemo(
    () => carbonEquivalents(stats.total),
    [stats.total]
  );

  /** Percentage of weekly goal used. */
  const goalProgress = useMemo(
    () => Math.min(100, (stats.week / WEEKLY_GOAL_KG) * 100),
    [stats.week]
  );

  /** Comparison with global average. */
  const vsGlobalPercent = useMemo(() => {
    if (avgDaily === 0) return 0;
    return Math.round(((avgDaily - GLOBAL_AVG_DAILY_KG) / GLOBAL_AVG_DAILY_KG) * 100);
  }, [avgDaily]);

  return (
    <>
      {/* Page heading */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-slate-500 text-sm mt-1">
          Your carbon footprint at a glance — understand your impact
        </p>
      </div>

      {/* Live region for screen readers */}
      <div aria-live="polite" aria-atomic="true" className="sr-only" role="status">
        Total emissions: {stats.total.toFixed(2)} kg CO₂. Weekly emissions: {stats.week.toFixed(2)} kg CO₂.
      </div>

      {/* ── Stat Cards ────────────────────────────────────── */}
      <section aria-label="Emission Statistics" className="mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              id: 'stat-today',
              label: "Today's Emissions",
              value: stats.today.toFixed(2),
              unit: 'kg CO₂',
              color: 'text-primary-600',
              bg: 'bg-primary-50',
              icon: '📅',
            },
            {
              id: 'stat-week',
              label: 'This Week',
              value: stats.week.toFixed(2),
              unit: 'kg CO₂',
              color: 'text-blue-600',
              bg: 'bg-blue-50',
              icon: '📊',
            },
            {
              id: 'stat-avg',
              label: 'Daily Average',
              value: avgDaily.toFixed(2),
              unit: 'kg CO₂/day',
              color: 'text-amber-600',
              bg: 'bg-amber-50',
              icon: '📈',
            },
            {
              id: 'stat-count',
              label: 'Activities Logged',
              value: String(stats.count),
              unit: 'total',
              color: 'text-purple-600',
              bg: 'bg-purple-50',
              icon: '✅',
            },
          ].map((s) => (
            <div
              key={s.id}
              id={s.id}
              className={`${s.bg} p-5 rounded-xl shadow-sm border border-slate-100`}
              role="group"
              aria-label={`${s.label}: ${s.value} ${s.unit}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span role="img" aria-hidden="true">{s.icon}</span>
                <h3 className="text-slate-500 text-sm font-medium">{s.label}</h3>
              </div>
              <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
              <p className="text-slate-400 text-sm">{s.unit}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Weekly Goal + Global Comparison ─────────────────── */}
      <section aria-label="Weekly Goal and Global Comparison" className="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Reduction Goal */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-2">
            🎯 Weekly Reduction Goal
          </h3>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-2xl font-bold text-slate-800">
              {stats.week.toFixed(1)}
            </span>
            <span className="text-sm text-slate-400 pb-0.5">
              / {WEEKLY_GOAL_KG} kg CO₂
            </span>
          </div>
          <div
            className="w-full bg-slate-100 rounded-full h-3"
            role="progressbar"
            aria-valuenow={Math.round(goalProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Weekly goal: ${Math.round(goalProgress)}% used`}
          >
            <div
              className={`h-3 rounded-full transition-all ${
                goalProgress > 80
                  ? 'bg-red-500'
                  : goalProgress > 50
                    ? 'bg-amber-500'
                    : 'bg-primary-500'
              }`}
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {goalProgress < 100
              ? `${(WEEKLY_GOAL_KG - stats.week).toFixed(1)} kg remaining this week`
              : 'Goal exceeded — check AI Insights for reduction tips'}
          </p>
        </div>

        {/* Global Comparison */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-2">
            🌍 vs. Global Average
          </h3>
          <div className="flex items-end gap-2 mb-2">
            <span className={`text-2xl font-bold ${vsGlobalPercent <= 0 ? 'text-primary-600' : 'text-red-500'}`}>
              {vsGlobalPercent > 0 ? '+' : ''}{vsGlobalPercent}%
            </span>
            <span className="text-sm text-slate-400 pb-0.5">
              {vsGlobalPercent <= 0 ? 'below average 🎉' : 'above average'}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Global average: <strong>{GLOBAL_AVG_DAILY_KG} kg CO₂/day</strong> per person
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Your average: <strong>{avgDaily.toFixed(2)} kg CO₂/day</strong>
          </p>
        </div>
      </section>

      {/* ── Carbon Equivalents ─────────────────────────────── */}
      {stats.total > 0 && (
        <section aria-label="Carbon Equivalents" className="mb-8">
          <h3 className="text-lg font-bold text-slate-800 mb-3">
            🌳 Your Impact in Perspective
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
              <span className="text-3xl block mb-1" role="img" aria-hidden="true">🌳</span>
              <p className="text-2xl font-bold text-primary-600">{equivalents.treeDays}</p>
              <p className="text-xs text-slate-500">tree-days needed to offset</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
              <span className="text-3xl block mb-1" role="img" aria-hidden="true">🚗</span>
              <p className="text-2xl font-bold text-blue-600">{equivalents.drivingKm} km</p>
              <p className="text-xs text-slate-500">of driving equivalent</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
              <span className="text-3xl block mb-1" role="img" aria-hidden="true">📱</span>
              <p className="text-2xl font-bold text-amber-600">{equivalents.smartphoneCharges}</p>
              <p className="text-xs text-slate-500">smartphone charges equivalent</p>
            </div>
          </div>
        </section>
      )}

      {/* ── Charts ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Pie Chart — Category Breakdown */}
        <section
          aria-label="Emission Breakdown by Category"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
        >
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            Emission Breakdown
          </h3>
          {categoryTotals.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-400 mb-4">
                No data yet — start tracking to see your breakdown
              </p>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                ➕ Log Your First Activity
              </Link>
            </div>
          ) : (
            <div aria-label="Pie chart of emission categories" role="img">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryTotals}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }: { name?: string; value?: number }) =>
                      `${CATEGORY_LABELS[name as keyof typeof CATEGORY_LABELS] ?? name ?? ''}: ${value ?? 0} kg`
                    }
                  >
                    {categoryTotals.map((_, i) => (
                      <Cell
                        key={`cell-${i}`}
                        fill={PIE_COLORS[i % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} kg CO₂`, 'Emissions']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Bar Chart — Weekly Trend */}
        <section
          aria-label="Weekly Emissions Trend"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
        >
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            7-Day Trend
          </h3>
          <div aria-label="Bar chart of daily emissions over 7 days" role="img">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={dailyEmissions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip formatter={(value) => [`${value} kg CO₂`, 'Emissions']} />
                <Bar
                  dataKey="emissions"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  name="CO₂ Emissions"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* ── Did You Know? ──────────────────────────────────── */}
      <section aria-label="Sustainability Facts" className="mb-8">
        <h3 className="text-lg font-bold text-slate-800 mb-3">
          💡 Did You Know?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              fact: 'Switching from beef to plant-based meals can reduce food emissions by up to 80%.',
              source: 'IPCC, 2023',
            },
            {
              fact: 'Using public transit instead of driving cuts transport emissions by 45% on average.',
              source: 'EPA, 2023',
            },
            {
              fact: 'LED bulbs use 75% less energy and last 25x longer than incandescent bulbs.',
              source: 'DEFRA, 2022',
            },
          ].map((item) => (
            <div
              key={item.fact}
              className="bg-gradient-to-br from-primary-50 to-blue-50 p-4 rounded-xl border border-primary-100"
            >
              <p className="text-sm text-slate-700 leading-relaxed">{item.fact}</p>
              <p className="text-xs text-slate-400 mt-2 italic">— {item.source}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Quick Actions ──────────────────────────────────── */}
      <section aria-label="Quick Actions" className="mb-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/track"
            className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <span className="text-3xl block mb-2" role="img" aria-hidden="true">➕</span>
            <span className="font-semibold text-slate-800">Log Activity</span>
            <p className="text-xs text-slate-400 mt-1">Track your daily carbon emissions</p>
          </Link>
          <Link
            to="/insights"
            className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <span className="text-3xl block mb-2" role="img" aria-hidden="true">✨</span>
            <span className="font-semibold text-slate-800">AI Insights</span>
            <p className="text-xs text-slate-400 mt-1">Get personalised reduction tips</p>
          </Link>
          <Link
            to="/eco-map"
            className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <span className="text-3xl block mb-2" role="img" aria-hidden="true">📍</span>
            <span className="font-semibold text-slate-800">Eco Map</span>
            <p className="text-xs text-slate-400 mt-1">Find sustainable places nearby</p>
          </Link>
        </div>
      </section>
    </>
  );
}
