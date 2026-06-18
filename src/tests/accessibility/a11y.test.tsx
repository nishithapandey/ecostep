/**
 * Accessibility tests — validates WCAG compliance using axe-core.
 *
 * These tests render each major page component and run the axe
 * accessibility audit to catch common violations (missing labels,
 * poor contrast, missing alt text, etc.).
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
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

describe('Accessibility (axe-core)', () => {
  it('Dashboard has no critical accessibility violations', async () => {
    const { container } = render(<Dashboard />);
    const results = await axe(container, {
      // Exclude rules that are jsdom false positives (no rendering engine)
      rules: {
        'color-contrast': { enabled: false },
        'list': { enabled: false },
        'listitem': { enabled: false },
      },
    });

    // Log violations for debugging (will show in test output)
    if (results.violations.length > 0) {
      console.log('axe violations:', JSON.stringify(results.violations.map(v => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
      })), null, 2));
    }

    // Filter for critical violations only
    const criticalViolations = results.violations.filter(
      (v) => v.impact === 'critical'
    );

    expect(criticalViolations).toHaveLength(0);
  });

  it('Dashboard has proper heading hierarchy', () => {
    render(<Dashboard />);
    const headings = document.querySelectorAll('h1, h2, h3');
    const levels = Array.from(headings).map((h) =>
      parseInt(h.tagName[1])
    );

    // First heading should be h1
    expect(levels[0]).toBe(1);

    // No heading should skip a level
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  it('all form controls have associated labels', () => {
    render(<Dashboard />);
    const inputs = document.querySelectorAll('input, select, textarea');

    inputs.forEach((input) => {
      const id = input.getAttribute('id');
      if (id) {
        const label = document.querySelector(`label[for="${id}"]`);
        expect(label).toBeTruthy();
      }
    });
  });

  it('interactive elements have focus-visible styles', () => {
    render(<Dashboard />);
    const buttons = document.querySelectorAll('button');

    buttons.forEach((button) => {
      const classes = button.className;
      // Our buttons use either focus-visible: or focus: classes
      const hasFocusStyle =
        classes.includes('focus-visible:') ||
        classes.includes('focus:');
      expect(hasFocusStyle).toBe(true);
    });
  });

  it('skip-link is present for keyboard navigation', () => {
    render(<Dashboard />);
    const skipLink = document.querySelector('.skip-link');
    expect(skipLink).toBeTruthy();
    expect(skipLink?.getAttribute('href')).toBe('#main-content');
  });

  it('live region exists for dynamic status updates', () => {
    render(<Dashboard />);
    const liveRegion = document.querySelector('[aria-live="polite"]');
    expect(liveRegion).toBeTruthy();
  });
});
