/**
 * Root application component.
 *
 * Wraps the page in an {@link ErrorBoundary} so unhandled rendering
 * errors display a friendly fallback instead of a blank screen.
 *
 * @module app/App
 */

import ErrorBoundary from '../components/common/ErrorBoundary';
import Dashboard from '../pages/Dashboard';

function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}

export default App;
