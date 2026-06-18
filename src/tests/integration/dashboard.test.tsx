/**
 * Integration tests for the Dashboard page.
 *
 * Verifies user flows: rendering, logging activities,
 * displaying stats, and deleting activities.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Dashboard from '../../pages/Dashboard';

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

// Mock ResizeObserver (required by Recharts) — must be a proper class
globalThis.ResizeObserver = class ResizeObserver {
  observe() { /* noop */ }
  unobserve() { /* noop */ }
  disconnect() { /* noop */ }
} as unknown as typeof globalThis.ResizeObserver;

describe('Dashboard Integration', () => {
  beforeEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  it('renders the header with app name', () => {
    render(<Dashboard />);
    expect(screen.getByText('EcoStep Carbon Tracker')).toBeDefined();
  });

  it('renders stat cards with zero values initially', () => {
    render(<Dashboard />);
    const zeroValues = screen.getAllByText('0.00');
    expect(zeroValues.length).toBeGreaterThanOrEqual(3);
  });

  it('renders the activity form with category select', () => {
    render(<Dashboard />);
    const categorySelect = screen.getByLabelText('Category');
    expect(categorySelect).toBeDefined();
  });

  it('renders the Log Activity button', () => {
    render(<Dashboard />);
    const button = screen.getByRole('button', { name: /log activity/i });
    expect(button).toBeDefined();
  });

  it('shows empty state message when no activities', () => {
    render(<Dashboard />);
    expect(
      screen.getByText(/no activities yet/i)
    ).toBeDefined();
  });

  it('logs an activity when form is submitted', () => {
    render(<Dashboard />);
    const amountInput = screen.getByLabelText(/distance/i);
    fireEvent.change(amountInput, { target: { value: '10' } });

    const submitBtn = screen.getByRole('button', { name: /log activity/i });
    fireEvent.click(submitBtn);

    expect(localStorageMock.setItem).toHaveBeenCalled();
  });

  it('renders skip-to-main link for accessibility', () => {
    render(<Dashboard />);
    const skipLink = screen.getByText('Skip to main content');
    expect(skipLink).toBeDefined();
    expect(skipLink.getAttribute('href')).toBe('#main-content');
  });

  it('renders Gemini AI tips section', () => {
    render(<Dashboard />);
    expect(screen.getByText(/AI Sustainability Tips/i)).toBeDefined();
  });

  it('renders Eco-Friendly Places section', () => {
    render(<Dashboard />);
    expect(screen.getByText(/Eco-Friendly Places/i)).toBeDefined();
  });

  it('renders the footer with Google Services mention', () => {
    render(<Dashboard />);
    expect(
      screen.getByText(/Firebase · Gemini AI · Maps/i)
    ).toBeDefined();
  });
});
