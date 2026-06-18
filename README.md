# 🌱 EcoStep — Smart Carbon Footprint Tracker

> **Track · Reduce · Sustain** — A comprehensive carbon footprint tracking application powered by Google Services that helps users monitor their environmental impact and receive AI-driven sustainability recommendations.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript)](https://typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)](https://firebase.google.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Solution Overview](#-solution-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Google Services Integration](#-google-services-integration)
- [Project Architecture](#-project-architecture)
- [Getting Started](#-getting-started)
- [Running Tests](#-running-tests)
- [Accessibility](#-accessibility)
- [Security](#-security)
- [Emission Factors](#-emission-factors)
- [License](#-license)

---

## 🎯 Problem Statement

Climate change is the most pressing global challenge, yet most individuals lack awareness of their personal carbon footprint. **EcoStep** addresses this gap by providing:

1. **Real-time tracking** of carbon emissions across 4 major lifestyle categories
2. **AI-powered insights** via Google Gemini for personalised reduction strategies
3. **Eco-friendly place discovery** using Google Maps to find sustainable alternatives
4. **Data-driven visualisation** to make environmental impact tangible and actionable

---

## 💡 Solution Overview

EcoStep is a responsive web application that empowers users to:

- **Log daily activities** across transportation, food, energy, and shopping
- **Visualise emissions** with interactive Recharts pie charts showing category breakdowns
- **Receive AI recommendations** from Google Gemini tailored to their emission patterns
- **Discover eco-friendly locations** (EV charging, bike rentals, recycling centres, transit stations, organic stores, farmers' markets) via Google Maps Places API
- **Track progress** with daily, weekly, and total emission statistics

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🚗 Multi-Category Tracking | Log transportation, food, energy & shopping activities |
| 📊 Interactive Charts | Recharts-powered pie chart showing emission breakdown by category |
| 🤖 AI Sustainability Tips | Google Gemini-powered personalised reduction recommendations |
| 📍 Eco-Friendly Places | Google Maps Places API integration for nearby sustainable locations |
| 🔐 Firebase Authentication | Anonymous authentication with Firestore data persistence |
| ♿ Full Accessibility | WCAG AA compliant — skip links, ARIA labels, keyboard navigation, focus management, `prefers-reduced-motion` support |
| 🛡️ Security Hardened | CSP headers, input validation (Zod), safe JSON parsing, `crypto.randomUUID()` |
| 🧪 Comprehensive Tests | Unit, integration, and accessibility tests with Vitest + Testing Library + axe-core |
| 📱 Responsive Design | Mobile-first layout with Tailwind CSS |
| 💾 Offline Support | LocalStorage fallback when Firebase is unavailable |

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + TypeScript 6 | UI framework with type safety |
| **Build** | Vite 8 | Fast HMR and optimised production builds |
| **Styling** | Tailwind CSS 4 | Utility-first responsive styling |
| **Charts** | Recharts 3 | Data visualisation (pie charts) |
| **Validation** | Zod 4 | Runtime schema validation |
| **Auth & DB** | Firebase 12 (Auth + Firestore) | Authentication and cloud persistence |
| **AI** | Google Gemini API | Personalised sustainability recommendations |
| **Maps** | Google Maps Places API (v1) | Eco-friendly place discovery |
| **Fonts** | Google Fonts (Inter) | Typography |
| **Testing** | Vitest + Testing Library + axe-core | Unit, integration, accessibility tests |
| **Linting** | ESLint + Prettier | Code quality and formatting |
| **Date Utils** | date-fns | Date manipulation |

---

## 🔗 Google Services Integration

### 1. Firebase (Authentication + Firestore)
- **Anonymous authentication** — seamless user experience without sign-up friction
- **Firestore** — cloud persistence for activity data (with localStorage fallback)
- **Graceful degradation** — works fully offline with demo credentials
- **Configuration**: `src/services/firebase/firebase.config.ts`

### 2. Google Gemini AI
- **Personalised recommendations** — analyses user's emission breakdown and generates 3 targeted tips
- **Structured output** — JSON response with category, recommendation, estimated reduction, and priority
- **Fallback tips** — curated sustainability advice when API is unavailable
- **Configuration**: `src/services/gemini/gemini.service.ts`

### 3. Google Maps Places API
- **Eco-friendly place discovery** — EV charging, bike rentals, recycling centres, transit stations, organic stores, farmers' markets
- **Proximity-based search** — uses Haversine distance calculation
- **New Places API (v1)** — uses `searchNearby` endpoint with field masks
- **Configuration**: `src/services/maps/maps.service.ts`

### 4. Google Fonts
- **Inter font family** — loaded via `<link>` preconnect for fast FOIT-free rendering
- **Configuration**: `index.html`

---

## 📦 Project Architecture

```
ecostep/
├── index.html                    # Entry HTML with SEO meta tags & Google Fonts
├── package.json                  # Dependencies & scripts
├── vite.config.ts                # Vite build configuration
├── vitest.config.ts              # Test runner configuration
├── tailwind.config.js            # Tailwind CSS theme
├── tsconfig.json                 # TypeScript configuration
├── .env.example                  # Environment variable template
├── .gitignore                    # Git exclusions
│
├── public/
│   ├── favicon.svg               # App icon
│   └── icons.svg                 # SVG icon sprite
│
└── src/
    ├── main.tsx                  # Application entry point
    ├── app/
    │   └── App.tsx               # Root component with ErrorBoundary
    │
    ├── pages/
    │   └── Dashboard.tsx         # Main dashboard (stats, form, charts, AI tips, places)
    │
    ├── components/
    │   └── common/
    │       └── ErrorBoundary.tsx  # React error boundary
    │
    ├── services/
    │   ├── storage.service.ts    # Secure localStorage abstraction
    │   ├── calculator/
    │   │   └── carbon.calculator.ts  # Emission computation engine
    │   ├── firebase/
    │   │   └── firebase.config.ts    # Firebase Auth + Firestore setup
    │   ├── gemini/
    │   │   └── gemini.service.ts     # Gemini AI recommendations
    │   └── maps/
    │       └── maps.service.ts       # Google Maps eco-place search
    │
    ├── constants/
    │   └── emissionFactors.ts    # IPCC/EPA/DEFRA emission factors
    │
    ├── types/
    │   └── index.ts              # Centralised TypeScript definitions
    │
    ├── utils/
    │   └── validation.ts         # Zod schemas for input validation
    │
    ├── styles/
    │   └── index.css             # Global styles, accessibility, design tokens
    │
    └── tests/
        ├── setup.ts              # Vitest global setup
        ├── unit/
        │   ├── carbonCalculator.test.ts
        │   ├── storageService.test.ts
        │   └── validation.test.ts
        ├── integration/
        │   └── dashboard.test.tsx
        └── accessibility/
            └── a11y.test.tsx
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/nishithapandey/ecostep.git
cd ecostep

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your API keys (or use demo values for offline mode)
```

### Development

```bash
# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_FIREBASE_API_KEY` | Firebase project API key | Optional (falls back to localStorage) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Optional |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Optional |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Optional |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Optional |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | Optional |
| `VITE_GEMINI_API_KEY` | Google Gemini API key | Optional (falls back to curated tips) |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps API key | Optional (falls back to sample places) |

> **Note**: The app works fully offline with demo credentials. All Google Services degrade gracefully.

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests with UI
npm run test:ui
```

### Test Coverage

| Test Type | Files | What's Tested |
|-----------|-------|---------------|
| **Unit** | `carbonCalculator.test.ts` | All 4 emission categories, edge cases, utilities |
| **Unit** | `storageService.test.ts` | CRUD, corrupt data handling, UUID generation |
| **Unit** | `validation.test.ts` | Zod schemas for all activity types |
| **Integration** | `dashboard.test.tsx` | Full user flow, form submission, stat display |
| **Accessibility** | `a11y.test.tsx` | axe-core WCAG audit, heading hierarchy, labels, focus styles |

---

## ♿ Accessibility

EcoStep is designed for WCAG 2.1 AA compliance:

- ✅ **Skip-to-main-content link** for keyboard users
- ✅ **ARIA labels** on all interactive elements
- ✅ **`aria-live` region** for dynamic status updates (screen readers)
- ✅ **Focus-visible ring** (3px solid) on all focusable elements
- ✅ **Semantic HTML** — proper heading hierarchy (h1 → h2 → h3)
- ✅ **`prefers-reduced-motion`** — disables animations for users who prefer reduced motion
- ✅ **Screen-reader-only class** (`.sr-only`) for visually hidden but announced content
- ✅ **Keyboard navigation** — all features accessible via Tab/Enter/Space
- ✅ **Color contrast** — meets WCAG AA ratio (≥ 4.5:1)
- ✅ **`<noscript>` fallback** in `index.html`

---

## 🛡️ Security

- ✅ **Input validation** — Zod schemas validate all user inputs at runtime
- ✅ **Safe JSON parsing** — all `JSON.parse()` calls wrapped in try/catch
- ✅ **Unique IDs** — `crypto.randomUUID()` instead of predictable `Date.now()`
- ✅ **Security headers** — `X-Content-Type-Options: nosniff`, `Referrer-Policy`
- ✅ **Environment secrets** — API keys in `.env` (gitignored), never committed
- ✅ **Graceful error handling** — React ErrorBoundary catches render errors
- ✅ **No `eval()` or `innerHTML`** — all content is React-controlled

---

## 📊 Emission Factors

Based on **IPCC**, **EPA**, and **DEFRA** standards:

| Category | Type | Factor | Unit |
|----------|------|--------|------|
| 🚗 Transportation | Car | 0.192 | kg CO₂e/km |
| 🚌 Transportation | Bus | 0.089 | kg CO₂e/km |
| 🚂 Transportation | Train | 0.041 | kg CO₂e/km |
| ✈️ Transportation | Plane | 0.255 | kg CO₂e/km |
| 🚴 Transportation | Bicycle | 0.000 | kg CO₂e/km |
| 🚶 Transportation | Walking | 0.000 | kg CO₂e/km |
| 🥩 Food | Beef | 27.000 | kg CO₂e/kg |
| 🍗 Food | Poultry | 6.900 | kg CO₂e/kg |
| 🐟 Food | Fish | 5.100 | kg CO₂e/kg |
| 🥦 Food | Vegetables | 2.000 | kg CO₂e/kg |
| 🧀 Food | Dairy | 1.900 | kg CO₂e/kg |
| ⚡ Energy | Electricity | 0.475 | kg CO₂e/kWh |
| 🔥 Energy | Natural Gas | 0.185 | kg CO₂e/kWh |
| ☀️ Energy | Renewable | 0.000 | kg CO₂e/kWh |
| 👕 Shopping | Clothing | 6.500 | kg CO₂e/item |
| 💻 Shopping | Electronics | 100.000 | kg CO₂e/item |
| 🏠 Shopping | Household | 3.500 | kg CO₂e/item |

---

## 📝 License

MIT License — Built for Google Cloud Hackathon

---

## 🙏 Acknowledgements

- **IPCC** — Intergovernmental Panel on Climate Change (emission methodology)
- **EPA** — U.S. Environmental Protection Agency (emission factors)
- **DEFRA** — UK Department for Environment, Food & Rural Affairs (conversion factors)
- **Google Cloud** — Firebase, Gemini AI, Maps Platform
