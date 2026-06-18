/**
 * Unit tests for ErrorBoundary component.
 *
 * Validates that the error boundary catches render errors
 * and displays a fallback UI.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import ErrorBoundary from '../../components/common/ErrorBoundary';

/** Component that deliberately throws during render. */
function ThrowingComponent(): never {
  throw new Error('Test render error');
}

/** Component that renders normally. */
function HealthyComponent() {
  return <div>All good</div>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    // Suppress console.error noise from React's error boundary logging
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <HealthyComponent />
      </ErrorBoundary>
    );
    expect(screen.getByText('All good')).toBeDefined();
  });

  it('renders fallback UI when a child throws', () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    // Should show some error fallback UI instead of crashing
    expect(screen.getByText(/something went wrong/i)).toBeDefined();
  });

  it('contains a recovery action in the fallback', () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    // Should have a way to recover (reload button or link)
    const reloadBtn = screen.queryByRole('button') || screen.queryByRole('link');
    expect(reloadBtn).toBeTruthy();
  });
});
