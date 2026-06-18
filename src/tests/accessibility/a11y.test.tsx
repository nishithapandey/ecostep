/**
 * Accessibility tests — validates WCAG compliance using axe-core.
 *
 * Renders each major page and runs axe accessibility audit.
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'vitest-axe';
import App from '../../app/App';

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
    key: vi.fn((): string | null => null),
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

function renderRoute(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );
}

describe('Accessibility (axe-core)', () => {
  it('Dashboard has no critical accessibility violations', async () => {
    const { container } = renderRoute('/');
    const results = await axe(container, {
      rules: {
        'color-contrast': { enabled: false },
        'list': { enabled: false },
        'listitem': { enabled: false },
      },
    });

    const criticalViolations = results.violations.filter(
      (v) => v.impact === 'critical'
    );
    expect(criticalViolations).toHaveLength(0);
  });

  it('Track page has no critical accessibility violations', async () => {
    const { container } = renderRoute('/track');
    const results = await axe(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });

    const criticalViolations = results.violations.filter(
      (v) => v.impact === 'critical'
    );
    expect(criticalViolations).toHaveLength(0);
  });

  it('has proper heading hierarchy', () => {
    renderRoute('/');
    const headings = document.querySelectorAll('h1, h2, h3');
    const levels = Array.from(headings).map((h) =>
      parseInt(h.tagName.charAt(1), 10)
    );

    if (levels.length > 0) {
      expect(levels[0]).toBe(1);
      for (let i = 1; i < levels.length; i++) {
        const current = levels[i] ?? 0;
        const prev = levels[i - 1] ?? 0;
        expect(current - prev).toBeLessThanOrEqual(1);
      }
    }
  });

  it('all form controls have associated labels', () => {
    renderRoute('/track');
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
    renderRoute('/track');
    const buttons = document.querySelectorAll('button');

    buttons.forEach((button) => {
      const classes = button.className;
      const hasFocusStyle =
        classes.includes('focus-visible:') ||
        classes.includes('focus:');
      expect(hasFocusStyle).toBe(true);
    });
  });

  it('skip-link is present for keyboard navigation', () => {
    renderRoute('/');
    const skipLink = document.querySelector('.skip-link');
    expect(skipLink).toBeTruthy();
    expect(skipLink?.getAttribute('href')).toBe('#main-content');
  });

  it('navigation uses semantic landmarks', () => {
    renderRoute('/');
    const nav = document.querySelector('nav');
    expect(nav).toBeTruthy();
    expect(nav?.getAttribute('aria-label')).toBe('Main navigation');
  });

  it('main content has proper id for skip link target', () => {
    renderRoute('/');
    const main = document.getElementById('main-content');
    expect(main).toBeTruthy();
    expect(main?.tagName).toBe('MAIN');
  });
});
