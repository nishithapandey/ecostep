/**
 * Integration tests for the EcoStep application.
 *
 * Tests all 4 pages: Dashboard, Track, Insights, Eco Map.
 * Uses MemoryRouter for route testing.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../app/App';
import DashboardPage from '../../pages/DashboardPage';
import TrackPage from '../../pages/TrackPage';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((_index: number): string | null => null),
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

// Mock ResizeObserver — must be a proper class
globalThis.ResizeObserver = class ResizeObserver {
  observe() { /* noop */ }
  unobserve() { /* noop */ }
  disconnect() { /* noop */ }
} as unknown as typeof globalThis.ResizeObserver;

/** Helper to render with router. */
function renderWithRouter(ui: React.ReactElement, initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
  );
}

describe('App Integration', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  // ── Navigation ──────────────────────────────────────────
  describe('Navigation', () => {
    it('renders the app header with EcoStep branding', () => {
      renderWithRouter(<App />);
      expect(screen.getByText('EcoStep')).toBeDefined();
    });

    it('renders navigation links', () => {
      renderWithRouter(<App />);
      expect(screen.getAllByText('Dashboard').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Track').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Insights').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Eco Map').length).toBeGreaterThanOrEqual(1);
    });

    it('renders skip-to-main link for accessibility', () => {
      renderWithRouter(<App />);
      const skipLink = screen.getByText('Skip to main content');
      expect(skipLink).toBeDefined();
      expect(skipLink.getAttribute('href')).toBe('#main-content');
    });

    it('renders the footer with Google Services mention', () => {
      renderWithRouter(<App />);
      expect(screen.getByText(/Firebase · Gemini AI · Maps/i)).toBeDefined();
    });
  });

  // ── Dashboard Page ──────────────────────────────────────
  describe('Dashboard Page', () => {
    it('renders stat cards with zero values initially', () => {
      renderWithRouter(<DashboardPage />);
      const zeroValues = screen.getAllByText('0.00');
      expect(zeroValues.length).toBeGreaterThanOrEqual(2);
    });

    it('renders the emission breakdown section', () => {
      renderWithRouter(<DashboardPage />);
      expect(screen.getByText('Emission Breakdown')).toBeDefined();
    });

    it('renders the 7-day trend chart', () => {
      renderWithRouter(<DashboardPage />);
      expect(screen.getByText('7-Day Trend')).toBeDefined();
    });

    it('renders quick action buttons', () => {
      renderWithRouter(<DashboardPage />);
      expect(screen.getByText('Log Activity')).toBeDefined();
      expect(screen.getByText('AI Insights')).toBeDefined();
      expect(screen.getByText('Eco Map')).toBeDefined();
    });
  });

  // ── Track Page ──────────────────────────────────────────
  describe('Track Page', () => {
    it('renders the activity form', () => {
      renderWithRouter(<TrackPage />);
      expect(screen.getByLabelText('Category')).toBeDefined();
      expect(screen.getByLabelText('Type')).toBeDefined();
    });

    it('renders the submit button', () => {
      renderWithRouter(<TrackPage />);
      const btn = screen.getByRole('button', { name: /log activity/i });
      expect(btn).toBeDefined();
    });

    it('shows empty state when no activities', () => {
      renderWithRouter(<TrackPage />);
      expect(screen.getByText(/no activities logged yet/i)).toBeDefined();
    });

    it('logs an activity when form is submitted', () => {
      renderWithRouter(<TrackPage />);
      const amountInput = screen.getByLabelText(/distance/i);
      fireEvent.change(amountInput, { target: { value: '10' } });

      const submitBtn = screen.getByRole('button', { name: /log activity/i });
      fireEvent.click(submitBtn);

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it('shows validation error for invalid input', () => {
      renderWithRouter(<TrackPage />);
      const submitBtn = screen.getByRole('button', { name: /log activity/i });
      fireEvent.click(submitBtn);

      expect(screen.getByRole('alert')).toBeDefined();
    });
  });

  // ── Eco Map Page ────────────────────────────────────────
  describe('Eco Map Page (route)', () => {
    it('renders the eco map page when navigated to', () => {
      renderWithRouter(<App />, '/eco-map');
      expect(screen.getByText('Eco-Friendly Map')).toBeDefined();
    });

    it('renders place filter tabs', () => {
      renderWithRouter(<App />, '/eco-map');
      const tabs = screen.getAllByText(/EV Charging/);
      expect(tabs.length).toBeGreaterThanOrEqual(1);
      const bikeTabs = screen.getAllByText(/Bike Rental/);
      expect(bikeTabs.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── Insights Page ───────────────────────────────────────
  describe('Insights Page (route)', () => {
    it('renders the insights page when navigated to', () => {
      renderWithRouter(<App />, '/insights');
      expect(screen.getByText('AI Sustainability Insights')).toBeDefined();
    });

    it('mentions Google Gemini', () => {
      renderWithRouter(<App />, '/insights');
      expect(screen.getByText(/Google Gemini/)).toBeDefined();
    });
  });
});
