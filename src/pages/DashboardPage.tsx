/**
 * Dashboard Page — Overview of carbon footprint statistics.
 *
 * Renders:
 * 1. Summary stat cards (today / week / total / activity count)
 * 2. Emission breakdown pie chart (Recharts)
 * 3. Weekly emissions bar chart showing daily trend
 * 4. Quick action buttons for common activities
 *
 * All data is memoised via the {@link useActivities} hook.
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

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#a855f7', '#14b8a6'];
const CATEGORY_LABELS: Record<string, string> = {
  transportation: '🚗 Transport',
  food: '🍽️ Food',
  energy: '⚡ Energy',
  shopping: '🛒 Shopping',
};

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
        Total emissions: {stats.total.toFixed(2)} kg CO₂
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
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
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
                      `${CATEGORY_LABELS[name ?? ''] ?? name ?? ''}: ${value ?? 0} kg`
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

      {/* ── Quick Actions ──────────────────────────────────── */}
      <section aria-label="Quick Actions" className="mb-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/track"
            className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow text-center"
          >
            <span className="text-3xl block mb-2" role="img" aria-hidden="true">➕</span>
            <span className="font-semibold text-slate-800">Log Activity</span>
            <p className="text-xs text-slate-400 mt-1">Track your daily carbon emissions</p>
          </Link>
          <Link
            to="/insights"
            className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow text-center"
          >
            <span className="text-3xl block mb-2" role="img" aria-hidden="true">✨</span>
            <span className="font-semibold text-slate-800">AI Insights</span>
            <p className="text-xs text-slate-400 mt-1">Get personalised reduction tips</p>
          </Link>
          <Link
            to="/eco-map"
            className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow text-center"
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
