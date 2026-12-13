# Keonjhar District Wushu Association (KDWA) Website

Official public-facing website and future CMS platform for the **Keonjhar District Wushu Association** (Keonjhar, Odisha, India), showcasing Wushu (Taolu & Sanda), news, upcoming events, affiliated dojos, photo/video gallery albums, championship medalists, leadership hierarchy, FAQs, and visitor contact inquiries.

## Technology Stack

- **Frontend (`client/`):** React 19, Vite 8, Tailwind CSS v3 (`@tailwindcss/forms`), `react-router-dom`, `oxlint`, `prettier`, `vitest`
- **Backend (`server/`):** Node.js (ESM), Express 5, Mongoose 9, MongoDB, `cors`, `bcryptjs`, `dotenv`

## Folder Structure

```text
wushu-keonjhar/
├── .github/                  # GitHub Actions CI workflow and PR template
├── client/                   # React + Vite frontend
│   ├── public/images/        # Local compressed WebP assets and sponsor SVGs
│   ├── scripts/              # File-size limit checker (<= 400 lines in src/)
│   └── src/
│       ├── components/       # Shared UI primitives (common/), cards/, layout/, gallery/
│       ├── data/             # Static content modules (ISO dates, unique IDs)
│       ├── features/home/    # Home page sections
│       ├── hooks/            # Reusable hooks (useCarousel, useAsyncData)
│       ├── pages/            # Route page components (Home eager, 8 subpages + 404 lazy)
│       ├── services/         # Async data-access layer (components never import data/ directly)
│       ├── tests/            # Vitest data-integrity and service tests
│       └── utils/            # Date formatting and YouTube URL validation utilities
├── docs/
│   ├── implementation/       # M1–M11 milestone & task plans
│   ├── requirements/         # KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md
│   ├── IMAGE_PLACEHOLDERS.md # Placeholder asset & sponsor logo inventory
│   └── LAUNCH_READINESS.md   # Remaining placeholders, permissions, and deploy checklist
└── server/                   # Express + Mongoose backend
    ├── src/                  # app.js (middleware/routes), index.js (DB + listen), config/, routes/
    └── tests/                # Node built-in tests for /api/health & middleware
```

## Installation

```bash
npm --prefix client install
npm --prefix server install
```

## Required Environment Variables

- **Server (`server/.env`, copied from `server/.env.example`):**
  - `PORT=4000` — Port for the Express API server
  - `MONGODB_URI=` — MongoDB Atlas or local MongoDB connection string
  - `CLIENT_URL=http://localhost:5173` — Allowed frontend origin for CORS
- **Client (`client/.env`, copied from `client/.env.example`):**
  - `VITE_API_URL=http://localhost:4000/api` — Backend API base URL (for M10+ integration)
  - `VITE_IMAGE_BASE_URL=/images` (optional) — Base path/URL used by `mediaService.getImageUrl()`

## Running Locally

### Client (Vite Dev Server)
```bash
npm run dev:client
# Serves http://localhost:5173
```

### Server (Express API)
```bash
npm run dev:server
# Serves http://localhost:4000 (requires MONGODB_URI in server/.env)
```

## CI and Test Commands

```bash
# Run full client + server CI from repository root
npm run ci

# Client CI only (oxlint, prettier --check, 400-line size check, vitest, vite build)
npm --prefix client run ci

# Server CI only (syntax checks + node:test health/middleware tests)
npm --prefix server run ci
```

## Render Static Site Deployment (SPA Routing)

When deploying `client/` as a Static Site on Render, configure a Rewrite rule in **Render Dashboard → Redirects/Rewrites** so direct browser refreshes and deep links (`/news`, `/events`, `/contact`, etc.) serve `index.html`:
- **Source:** `/*`
- **Destination:** `/index.html`
- **Action:** `Rewrite`

*(Note: Production Render deployment has not been configured or verified yet.)*

## Documentation Links

- [AGENTS.md](./AGENTS.md) — Project rules, architecture conventions, and AI workflow
- [docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md](./docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md) — Data fields & permissions specification
- [docs/implementation/README.md](./docs/implementation/README.md) — M1–M11 milestone & task plan
- [docs/IMAGE_PLACEHOLDERS.md](./docs/IMAGE_PLACEHOLDERS.md) — Image and sponsor logo placeholder inventory
- [docs/LAUNCH_READINESS.md](./docs/LAUNCH_READINESS.md) — Pre-launch verification & blocker checklist
