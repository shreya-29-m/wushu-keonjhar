# Keonjhar District Wushu Association (KDWA) Website

Official public-facing website and CMS platform for the **Keonjhar District Wushu Association** (Keonjhar, Odisha, India), showcasing Wushu (Taolu & Sanda), news, upcoming events, affiliated dojos, photo/video gallery albums, championship medalists, leadership hierarchy, FAQs, visitor contact inquiries, and an authenticated `/admin` CMS.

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
│   ├── implementation/       # M1–M12 milestone plans & API permissions matrix
│   ├── requirements/         # KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md
│   ├── IMAGE_PLACEHOLDERS.md # Placeholder asset & sponsor logo inventory
│   └── LAUNCH_READINESS.md   # Remaining placeholders, permissions, and deploy checklist
└── server/                   # Express + Mongoose backend
    ├── src/                  # app.js, index.js, config/, middleware/, models/, routes/, seed/, services/, utils/
    └── tests/                # node:test unit suites & integration/ (mongodb-memory-server)
```

## Installation

```bash
npm --prefix client install
npm --prefix server install
```

## Environment Variables

- **Server (`server/.env`, copied from `server/.env.example`):**
  - `PORT=4000` — Port for the Express API server (optional; defaults to `4000`)
  - `MONGODB_URI=` — MongoDB Atlas or local MongoDB connection string (required; validated on startup)
  - `CLIENT_URL=http://localhost:5173` — Allowed frontend origin for CORS (defaults to `undefined` in `env.js`; required in production pointing to the deployed frontend origin)
  - `TRUST_PROXY=` — Express reverse-proxy setting (defaults to `false`; set to `1` behind Render, or `true` / hop count)
  - `JWT_SECRET=` — Secret key for signing admin JWT tokens (required; minimum 32 characters)
  - `JWT_EXPIRES_IN=8h` — JWT expiration window (optional; defaults to `8h`)
  - `PLATFORM_RECOVERY_KEY=` — Server-side recovery key for Platform Admin emergency reset (16+ random chars)
  - `RESEND_API_KEY=` — Resend API key for admin password-reset & email-change verification emails
  - `RESEND_FROM_EMAIL=` — Sender address for Resend emails (production delivery to arbitrary recipients requires a verified sender domain; `emailService.js` defaults to Resend's testing/default sender `Keonjhar Wushu Admin <onboarding@resend.dev>`)
  - `CLOUDINARY_CLOUD_NAME=`, `CLOUDINARY_API_KEY=`, `CLOUDINARY_API_SECRET=` — Server-side Cloudinary upload credentials
  - `CLOUDINARY_UPLOAD_FOLDER=kdwa-gallery` — Optional server-configured upload folder read by `env.js` (defaults to `kdwa-gallery`, and `${CLOUDINARY_UPLOAD_FOLDER}/videos` for videos; clients cannot control or override the upload folder)
  - `PLATFORM_ADMIN_NAME=`, `PLATFORM_ADMIN_EMAIL=`, `PLATFORM_ADMIN_PASSWORD=` — One-time initial Platform Admin bootstrap values used only by `npm --prefix server run seed:admin` (remove after provisioning)
- **Client (`client/.env`, copied from `client/.env.example`):**
  - `VITE_API_URL=http://localhost:4000/api` — Backend API base URL for live mode (leave unset for offline static demo mode)
  - `VITE_IMAGE_BASE_URL=/images` (optional) — Base path/URL used by `mediaService.getImageUrl()`

## Initial Platform Admin & Database Seeding

```bash
# Provision the first Platform Admin once (requires MONGODB_URI and PLATFORM_ADMIN_* in server/.env)
npm --prefix server run seed:admin

# Optional: manually upsert baseline content records idempotently
npm --prefix server run seed
```

- `seed:admin` creates the initial `platform_admin` account idempotently (minimum 8-character password) and refuses to escalate an existing non-platform account. Remove `PLATFORM_ADMIN_*` variables after provisioning.
- On server startup, `ensureBaselineData()` uses an atomic MongoDB lease (`SiteConfig.baselineSeedState`) so initial content is seeded once without re-inserting records deleted by an admin.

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

# Server CI only (oxlint, prettier --check, 400-line size check, node:test unit tests)
npm --prefix server run ci

# Server MongoDB integration tests (mongodb-memory-server)
npm --prefix server run test:integration
```

## Render Deployment (SPA Routing & Backend)

When deploying `client/` as a Static Site on Render, configure a Rewrite rule in **Render Dashboard → Redirects/Rewrites** so direct browser refreshes and deep links (`/news`, `/events`, `/gallery`, `/admin`, etc.) serve `index.html`:
- **Source:** `/*`
- **Destination:** `/index.html`
- **Action:** `Rewrite`

For the Render backend Web Service, set `TRUST_PROXY=1`, set `CLIENT_URL` to the deployed frontend origin, and configure the required `server/.env.example` secrets (`MONGODB_URI`, `JWT_SECRET`, `PLATFORM_RECOVERY_KEY`, `RESEND_*`, `CLOUDINARY_*`).

*(Status: Both the Render frontend Static Site and backend Web Service are deployed and live, with direct frontend routes and refreshes manually verified; full production environment variable and end-to-end CMS/integration checks remain part of final launch verification.)*

## Documentation Links

- [AGENTS.md](./AGENTS.md) — Project rules, architecture conventions, and AI workflow
- [docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md](./docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md) — Data fields & permissions specification
- [docs/implementation/README.md](./docs/implementation/README.md) — M1–M12 milestone & task plan
- [docs/implementation/M12-API-PERMISSIONS.md](./docs/implementation/M12-API-PERMISSIONS.md) — Complete API endpoints, permissions, and env reference
- [docs/IMAGE_PLACEHOLDERS.md](./docs/IMAGE_PLACEHOLDERS.md) — Image and sponsor logo placeholder inventory
- [docs/LAUNCH_READINESS.md](./docs/LAUNCH_READINESS.md) — Pre-launch verification & blocker checklist
