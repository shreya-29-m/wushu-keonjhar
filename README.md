# Keonjhar District Wushu Association (KDWA) Website

Official MERN web platform for the **Keonjhar District Wushu Association** (Keonjhar, Odisha).

## Tech Stack
- **Frontend (`client/`):** React 19, Vite 8, Tailwind CSS v3, `oxlint`
- **Backend (`server/`):** Node.js, Express 5, Mongoose 9, MongoDB

## Local Setup

1. **Install dependencies:**
   ```bash
   npm --prefix client install
   npm --prefix server install
   ```

2. **Environment variables:**
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `PORT=4000`, `CLIENT_URL=http://localhost:5173`.
   - Copy `client/.env.example` to `client/.env` (uses `VITE_API_URL=http://localhost:4000/api`).

3. **Run development servers:**
   ```bash
   npm run dev:server   # http://localhost:4000
   npm run dev:client   # http://localhost:5173
   ```

## Single CI Command
Run linting, production build, and server syntax check from the repository root:
```bash
npm run ci
```

## Render Static Site Deployment (SPA Routing)
When deploying `client/` as a Static Site on Render, direct browser refreshes or deep links (such as `/news`, `/events`, `/contact`) require a Rewrite rule in **Render Dashboard → Redirects/Rewrites** so all client routes serve `index.html`:
- **Source:** `/*`
- **Destination:** `/index.html`
- **Action:** `Rewrite`

## Documentation & Implementation Plan
- [AGENTS.md](./AGENTS.md) — Agent & coding rules
- [docs/implementation/README.md](./docs/implementation/README.md) — M1–M11 Milestone & Task Plan
- [KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md](./KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md) — Data fields & permissions spec
