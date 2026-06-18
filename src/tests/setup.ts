/**
 * Vitest global test setup.
 *
 * - Extends matchers with `@testing-library/jest-dom` for DOM assertions.
 * - Runs cleanup after each test to prevent cross-test leakage.
 */

import '@testing-library/jest-dom';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});
