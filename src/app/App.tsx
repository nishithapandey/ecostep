/**
 * Root application component with client-side routing.
 *
 * Uses React Router v7 with a Layout shell that provides
 * persistent navigation across all pages.
 *
 * Route structure:
 * - `/`           → Dashboard (overview stats & charts)
 * - `/track`      → Track (log activities)
 * - `/insights`   → Insights (Gemini AI recommendations)
 * - `/eco-map`    → Eco Map (Google Maps eco-places)
 *
 * @module app/App
 */

import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from '../components/common/ErrorBoundary';
import Layout from '../components/Layout';
import DashboardPage from '../pages/DashboardPage';
import TrackPage from '../pages/TrackPage';
import InsightsPage from '../pages/InsightsPage';
import EcoMapPage from '../pages/EcoMapPage';

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="track" element={<TrackPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="eco-map" element={<EcoMapPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
