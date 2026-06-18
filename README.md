# 🌱 EcoStep — Carbon Footprint Awareness Platform

> **Track · Reduce · Sustain** — A comprehensive carbon footprint awareness platform that helps individuals understand, track, and reduce their environmental impact through simple actions and personalized insights powered by Google Services.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)](https://typescriptlang.org/)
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
- [Deployment](#-deployment)
- [Accessibility](#-accessibility)
- [Security](#-security)
- [Code Quality](#-code-quality)
- [Emission Factors](#-emission-factors)
- [License](#-license)

---

## 🎯 Problem Statement

Climate change is the most pressing global challenge, yet most individuals lack awareness of their personal carbon footprint. **EcoStep** addresses this gap by providing:

1. **Understanding** — Interactive visualisations, carbon equivalents (trees/driving/phone charges), and comparison with the global average (13.15 kg CO₂/day per person)
2. **Tracking** — Multi-category activity logging across transportation, food, energy, and shopping with validated form inputs
3. **Reducing** — AI-powered personalised recommendations from Google Gemini with priority ratings and estimated CO₂ reduction amounts
4. **Simple Actions** — Weekly reduction goals with progress bar, eco-friendly place discovery via Google Maps with directions, and educational sustainability facts from IPCC/EPA/DEFRA

---

## 💡 Solution Overview

EcoStep is a multi-page responsive web application with **4 core experiences**:

| Page | Purpose | Problem Statement Alignment |
|------|---------|----------------------------|
| **📊 Dashboard** | Understand your impact | Stat cards, pie chart, 7-day trend, carbon equivalents, global comparison, weekly goal, educational facts |
| **➕ Track** | Log daily activities | Multi-category form, Zod validation, recent history, delete actions |
| **✨ Insights** | Personalised AI tips | Google Gemini analysis, priority ratings, CO₂ reduction estimates |
| **📍 Eco Map** | Find eco-friendly places | Google Maps embed, type filters, directions links, impact statistics |

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🚗 Multi-Category Tracking | Log transportation, food, energy & shopping activities with 17 sub-types |
| 📊 Interactive Charts | Recharts pie chart (category breakdown) + bar chart (7-day trend) |
| 🌳 Carbon Equivalents | "Your 10 kg CO₂ = 167 tree-days to offset, 52 km of driving" |
| 🌍 Global Comparison | Compare your daily average vs world average (13.15 kg/day) |
| 🎯 Weekly Goals | Progress bar for weekly reduction target with visual colour coding |
| 💡 Educational Facts | "Did You Know?" cards with IPCC/EPA/DEFRA sourced sustainability facts |
| 🤖 AI Sustainability Tips | Google Gemini-powered personalised reduction recommendations |
| 📍 Eco-Friendly Places | Google Maps integration with directions to 6 sustainable place types |
| 🔐 Firebase Integration | Anonymous authentication + Firestore cloud persistence |
| 🛡️ Security Hardened | CSP meta tag, Zod validation, safe JSON parsing, `crypto.randomUUID()` |
| ♿ Full Accessibility | WCAG 2.1 AA — skip links, ARIA, keyboard nav, focus-visible, reduced-motion |
| 🧪 111+ Tests | Unit, integration, accessibility (axe-core), property-based (fast-check) |
| 📱 Responsive Design | Mobile-first layout with Tailwind CSS v4 |
| 🐳 Docker Ready | Multi-stage Dockerfile for Google Cloud Run deployment |
| 💾 Offline Support | LocalStorage fallback when Firebase is unavailable |
| 🔄 Custom Hooks | `useActivities` for state management, `useDebounce` for efficiency |

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + TypeScript (Strict) | UI framework with strict type safety |
| **Routing** | React Router v7 | Client-side multi-page navigation |
| **Build** | Vite 8 | Fast HMR and optimised production builds |
| **Styling** | Tailwind CSS v4 (@theme) | Utility-first responsive styling |
| **Charts** | Recharts 3 | Data visualisation (pie + bar charts) |
| **Validation** | Zod 4 | Runtime schema validation |
| **Auth & DB** | Firebase 12 (Auth + Firestore) | Authentication and cloud persistence |
| **AI** | Google Gemini API | Personalised sustainability recommendations |
| **Maps** | Google Maps (Embed + Places API v1) | Eco-friendly place discovery + directions |
| **Fonts** | Google Fonts (Inter) | Typography |
| **Testing** | Vitest + Testing Library + axe-core + fast-check | Unit, integration, a11y, property-based |
| **Deployment** | Docker + Cloud Run | Containerised production deployment |
| **Server** | Node.js (built-in HTTP) | Lightweight static server with SPA fallback |

---

## 🔗 Google Services Integration

### 1. Firebase (Authentication + Firestore)
- **Anonymous authentication** — seamless UX without sign-up friction
- **Firestore CRUD** — `addDoc`, `getDocs`, `deleteDoc` for cloud persistence
- **Graceful degradation** — falls back to localStorage when Firebase is unavailable
- **Files**: [`firebase.config.ts`](src/services/firebase/firebase.config.ts), [`firestore.service.ts`](src/services/firebase/firestore.service.ts)

### 2. Google Gemini AI
- **Personalised recommendations** — analyses user's emission breakdown across 4 categories
- **Structured JSON output** — category, recommendation, estimated reduction, priority
- **Curated fallback tips** — always delivers value even without API key
- **File**: [`gemini.service.ts`](src/services/gemini/gemini.service.ts)

### 3. Google Maps (Embed + Places API)
- **Maps Embed** — interactive Google Maps iframe on the Eco Map page
- **Places API v1** — `searchNearby` for EV charging, bike rentals, recycling, transit, organic stores, farmers' markets
- **Get Directions** — deep links to Google Maps for navigation
- **Haversine distance** — calculates proximity to each eco-friendly place
- **File**: [`maps.service.ts`](src/services/maps/maps.service.ts)

### 4. Google Fonts
- **Inter font family** — preconnected for fast FOIT-free rendering
- **File**: [`index.html`](index.html)

---

## 📦 Project Architecture

```
ecostep/
├── index.html                    # Entry HTML with SEO, CSP, Google Fonts
├── package.json                  # Dependencies & scripts (v1.0.0)
├── Dockerfile                    # Multi-stage Docker build for Cloud Run
├── server.js                     # Production static server (Node.js built-in)
├── .dockerignore                 # Docker build exclusions
├── .env.example                  # Environment variable template
├── .gitignore                    # Git exclusions
├── LICENSE                       # MIT License
│
├── vite.config.ts                # Vite build configuration
├── vitest.config.ts              # Test runner configuration
├── tsconfig.json                 # TypeScript root configuration
├── tsconfig.app.json             # App tsconfig (strict mode)
├── postcss.config.js             # PostCSS + Tailwind CSS v4
├── eslint.config.js              # ESLint flat config
├── .prettierrc                   # Prettier formatting
│
├── public/
│   └── favicon.svg               # App icon
│
└── src/
    ├── main.tsx                  # Entry point with BrowserRouter
    ├── app/
    │   └── App.tsx               # Router with ErrorBoundary + Layout
    │
    ├── components/
    │   ├── Layout.tsx            # App shell with navigation (NavLink)
    │   └── common/
    │       └── ErrorBoundary.tsx  # React error boundary
    │
    ├── pages/
    │   ├── DashboardPage.tsx     # Stats + charts + goals + equivalents + facts
    │   ├── TrackPage.tsx         # Activity logging form + history
    │   ├── InsightsPage.tsx      # Gemini AI recommendations
    │   └── EcoMapPage.tsx        # Google Maps + eco-place directory
    │
    ├── hooks/
    │   ├── useActivities.ts      # Activity CRUD + memoised stats
    │   └── useDebounce.ts        # Generic debounce hook
    │
    ├── services/
    │   ├── storage.service.ts    # Secure localStorage abstraction
    │   ├── calculator/
    │   │   └── carbon.calculator.ts  # Emission computation engine
    │   ├── firebase/
    │   │   ├── firebase.config.ts    # Firebase Auth + Firestore setup
    │   │   └── firestore.service.ts  # Firestore CRUD operations
    │   ├── gemini/
    │   │   └── gemini.service.ts     # Gemini AI recommendations
    │   └── maps/
    │       └── maps.service.ts       # Google Maps eco-place search
    │
    ├── constants/
    │   ├── emissionFactors.ts    # IPCC/EPA/DEFRA emission factors
    │   └── ui.constants.ts       # Shared icons, labels, equivalents (DRY)
    │
    ├── types/
    │   └── index.ts              # Centralised TypeScript definitions
    │
    ├── utils/
    │   └── validation.ts         # Zod schemas for input validation
    │
    ├── styles/
    │   └── index.css             # Design tokens (@theme), a11y, base styles
    │
    └── tests/
        ├── setup.ts              # Vitest global setup
        ├── unit/
        │   ├── carbonCalculator.test.ts    # 26 tests
        │   ├── storageService.test.ts      # 9 tests
        │   ├── validation.test.ts          # 12 tests
        │   ├── firestoreService.test.ts    # 5 tests
        │   ├── geminiService.test.ts       # 4 tests
        │   ├── mapsService.test.ts         # 5 tests
        │   ├── uiConstants.test.ts         # 10 tests
        │   ├── useDebounce.test.ts         # 5 tests
        │   ├── errorBoundary.test.tsx      # 3 tests
        │   └── propertyBased.test.ts       # 7 tests (fast-check)
        ├── integration/
        │   └── dashboard.test.tsx          # 17 tests
        └── accessibility/
            └── a11y.test.tsx               # 8 tests (axe-core)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0

### Installation

```bash
git clone https://github.com/nishithapandey/ecostep.git
cd ecostep
npm install
cp .env.example .env
```

### Development

```bash
npm run dev        # Start dev server (http://localhost:5173)
npm run build      # Production build
npm start          # Production server (http://localhost:8080)
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_FIREBASE_API_KEY` | Firebase project API key | Optional |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Optional |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Optional |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Optional |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Optional |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | Optional |
| `VITE_GEMINI_API_KEY` | Google Gemini API key | Optional |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps API key | Optional |

> **Note**: All Google Services degrade gracefully — the app works fully offline with curated data.

---

## 🧪 Running Tests

```bash
npm test                # Run all 111 tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
```

### Test Coverage

| Test Type | File | Tests | Coverage |
|-----------|------|-------|----------|
| **Unit** | `carbonCalculator.test.ts` | 26 | All emission categories, edge cases, utilities |
| **Unit** | `validation.test.ts` | 12 | Zod schemas for all activity types |
| **Unit** | `uiConstants.test.ts` | 10 | Shared constants, carbon equivalents formula |
| **Unit** | `storageService.test.ts` | 9 | CRUD, corrupt data, UUID generation |
| **Unit** | `propertyBased.test.ts` | 7 | fast-check: non-negative, linearity, zero-emissions |
| **Unit** | `firestoreService.test.ts` | 5 | Firestore CRUD graceful degradation |
| **Unit** | `useDebounce.test.ts` | 5 | Hook: delay, rapid changes, defaults |
| **Unit** | `mapsService.test.ts` | 5 | Maps fallback places + data validation |
| **Unit** | `geminiService.test.ts` | 4 | Gemini fallback behavior + data shapes |
| **Unit** | `errorBoundary.test.tsx` | 3 | ErrorBoundary catch + fallback UI + recovery |
| **Integration** | `dashboard.test.tsx` | 17 | All 4 pages, routing, form submission |
| **Accessibility** | `a11y.test.tsx` | 8 | axe-core WCAG audit, landmarks, labels |

---

## 🐳 Deployment

### Docker (Google Cloud Run)

```bash
docker build -t ecostep .
docker run -p 8080:8080 ecostep

gcloud run deploy ecostep \
  --image gcr.io/PROJECT_ID/ecostep \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Production Server

The production server (`server.js`) is a lightweight, zero-dependency Node.js HTTP server that:
- Serves the Vite production build from `dist/`
- Handles SPA client-side routing (falls back to `index.html`)
- Prevents path traversal attacks via boundary checks
- Applies security headers (`X-Content-Type-Options`, `X-Frame-Options`, etc.)
- Sets appropriate cache headers (immutable for hashed assets)

---

## ♿ Accessibility

EcoStep is designed for WCAG 2.1 AA compliance:

- ✅ **Skip-to-main-content link** for keyboard users
- ✅ **ARIA labels** on all interactive elements
- ✅ **`aria-live` region** for dynamic status updates (screen readers)
- ✅ **`aria-current="page"`** on active navigation link
- ✅ **`role="progressbar"`** with `aria-valuenow` on weekly goal
- ✅ **Focus-visible ring** (3px solid) on all focusable elements
- ✅ **Semantic HTML** — `<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, `<article>`
- ✅ **Heading hierarchy** — h1 → h2 → h3, validated by axe-core
- ✅ **`prefers-reduced-motion`** — disables animations
- ✅ **Screen-reader-only class** (`.sr-only`) for visually hidden content
- ✅ **Keyboard navigation** — all features accessible via Tab/Enter/Space
- ✅ **`<noscript>` fallback** with `role="alert"` in `index.html`
- ✅ **Form controls** — all `<input>` and `<select>` have associated `<label>` + `aria-describedby`

---

## 🛡️ Security

- ✅ **Content Security Policy** — `<meta http-equiv="Content-Security-Policy">` restricting script/style/connect sources
- ✅ **Input validation** — Zod schemas validate all user inputs at runtime
- ✅ **Safe JSON parsing** — all `JSON.parse()` calls wrapped in try/catch
- ✅ **Unique IDs** — `crypto.randomUUID()` instead of predictable `Date.now()`
- ✅ **Security headers** — `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection`
- ✅ **Path traversal prevention** — server.js validates file paths against dist directory
- ✅ **Environment secrets** — API keys in `.env` (gitignored), never committed
- ✅ **Error boundary** — React ErrorBoundary catches unhandled render errors
- ✅ **No `eval()` or `innerHTML`** — all content is React-controlled
- ✅ **CSP-safe** — no inline scripts or styles

---

## 📐 Code Quality

- ✅ **TypeScript strict mode** — `strict: true`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `forceConsistentCasingInFileNames`
- ✅ **Zero `any` types** across entire codebase
- ✅ **DRY constants** — shared `ui.constants.ts` eliminates icon/label duplication
- ✅ **Custom hooks** — business logic extracted from components
- ✅ **Pure helper functions** — `buildDetails()`, `carbonEquivalents()` separated from React
- ✅ **JSDoc documentation** — every module, export, and function documented
- ✅ **Immutable data** — `readonly` interfaces, `as const` assertions
- ✅ **Map over Record** — `Map<>` used for grouping instead of `Record<>` with index access
- ✅ **ESLint + Prettier** — consistent formatting and linting
- ✅ **No dead code** — zero empty directories, zero unused files, zero template leftovers
- ✅ **Tailwind CSS v4** — uses `@theme` in CSS, no legacy `tailwind.config.js`
- ✅ **Property-based testing** — fast-check validates calculator invariants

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

[MIT License](LICENSE) — Built for the Google Cloud Solution Challenge

---

## 🙏 Acknowledgements

- **IPCC** — Intergovernmental Panel on Climate Change
- **EPA** — U.S. Environmental Protection Agency
- **DEFRA** — UK Department for Environment, Food & Rural Affairs
- **Google Cloud** — Firebase, Gemini AI, Maps Platform, Cloud Run
