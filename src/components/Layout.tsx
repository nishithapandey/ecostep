/**
 * Layout — Application shell with responsive navigation.
 *
 * Provides the persistent header, navigation bar, and footer
 * that wraps all routed page content via the `<Outlet />`.
 *
 * Accessibility:
 * - Semantic `<header>`, `<nav>`, `<main>`, `<footer>` landmarks
 * - `aria-current="page"` on the active link
 * - Skip-to-main-content link
 *
 * @module components/Layout
 */

import { NavLink, Outlet } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/track', label: 'Track', icon: '➕' },
  { to: '/insights', label: 'Insights', icon: '✨' },
  { to: '/eco-map', label: 'Eco Map', icon: '📍' },
] as const;

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Skip link — accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-4 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl" role="img" aria-hidden="true">
              🌱
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                EcoStep
              </h1>
              <p className="text-primary-200 text-xs">
                Track · Reduce · Sustain
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation">
            <ul className="flex gap-1" role="list">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'text-primary-200 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span role="img" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span aria-current={isActive ? 'page' : undefined}>
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>
            EcoStep Carbon Footprint Awareness Platform • Built with React,
            TypeScript & Google Services (Firebase · Gemini AI · Maps)
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Emission factors sourced from IPCC, EPA & DEFRA standards
          </p>
        </div>
      </footer>
    </div>
  );
}
