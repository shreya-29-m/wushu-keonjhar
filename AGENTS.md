# AGENTS.md — Keonjhar District Wushu Association

## 1. Project Summary
Official public-facing website and future CMS platform for the **Keonjhar District Wushu Association (KDWA)** (Keonjhar, Odisha, India), showcasing Wushu (Taolu & Sanda), news, upcoming events, affiliated dojos, photo/video gallery albums, championship medalists, leadership hierarchy, FAQs, and visitor contact inquiries.

## 2. Tech Stack
- **Frontend (`client/`):** React 19, Vite 8, Tailwind CSS v3 (`@tailwindcss/forms`), `react-router-dom`, `oxlint`, `prettier`, `vitest`.
- **Backend (`server/`):** Node.js (ESM), Express 5, Mongoose 9, MongoDB, `cors`, `bcryptjs`, `jsonwebtoken`, `dotenv`, `oxlint`, `prettier`.

## 3. Folder Structure
- `client/src/pages/` — Thin route page components (`HomePage`, `NewsPage`, `EventsPage`, `DojosPage`, `GalleryPage`, `AchievementsPage`, `MembersPage`, `FaqsPage`, `ContactPage`, `NotFoundPage`, plus `admin/AdminLoginPage`, `admin/AdminDashboardPage`).
- `client/src/components/layout/` — Shared page chrome (`PageLayout`, `Navbar`, `Footer`, `SubpageBreadcrumb`).
- `client/src/components/common/` — Reusable UI primitives (`Button`, `EmptyState`, `Modal`, `NavLink`, `SectionHeading`, `SiteImage`).
- `client/src/components/cards/` — Reusable domain cards (`DojoCard`, `EventCard`, `MemberCard`, `NewsCard`, `SponsorCard`).
- `client/src/components/admin/` — Modular CMS dashboard panels (`AdminFieldInput`, `adminSchemas`, `CollectionCrudPanel`, `MessagesPanel`, `SiteConfigPanel`).
- `client/src/features/home/` — Home page sections (`HeroSection`–`ContactSection`).
- `client/src/components/gallery/` — Gallery-specific components (`AlbumModal`).
- `client/src/lib/` — Frontend API client (`api.js` for `VITE_API_URL` requests and offline fallback).
- `client/src/data/` — Static content modules matching `docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md` field names.
- `client/src/services/` — Data-access adapter layer (calls live backend when configured, with clean fallback to `data/`).
- `client/src/hooks/` — Reusable React hooks (`useAsyncData`, `useCarousel`, `usePublicResource`).
- `client/public/images/` — Compressed local WebP image assets.
- `client/scripts/` — Repo quality scripts (`check-file-size.js`).
- `server/src/` — Express backend (`app.js`, `index.js`, `config/`, `middleware/`, `models/`, `routes/`, `seed/`, `services/`, `utils/`), plus `server/tests/` (unit + `integration/`).
- `docs/implementation/` — Milestone & task breakdown (`M1`–`M12`) and `M12-API-PERMISSIONS.md`.
- `docs/agent-handover/` — Current project handover & status docs (kept in sync with `main`).

## 4. Commands
Verify against `package.json` before running:
- **Root:**
  - `npm run dev:client` — Start Vite dev server (`http://localhost:5173`)
  - `npm run dev:server` — Start Express dev server (`http://localhost:4000`)
  - `npm run lint:client` — Run `oxlint` in `client/`
  - `npm run build:client` — Run `vite build` in `client/`
  - `npm run check:server` — Run `npm --prefix server run ci`
  - `npm run ci` — Run client and server CI checks
- **Client (`client/`):**
  - `npm run dev` — Start Vite dev server
  - `npm run build` — Production Vite build
  - `npm run lint` — Run `oxlint`
  - `npm run format` — Format files with Prettier
  - `npm run format:check` — Verify Prettier formatting
  - `npm run check:size` — Fail if any `.js`, `.jsx`, or `.css` file in `client/src/` exceeds 400 lines
  - `npm test` — Run `vitest run`
  - `npm run ci` — Run `lint`, `format:check`, `check:size`, `test`, and `build` in sequence
- **Server (`server/`):**
  - `npm run dev` / `npm start` — Start Express server (`http://localhost:4000`)
  - `npm run seed` — Idempotently populate baseline Keonjhar records into MongoDB
  - `npm run seed:admin` — Provision the initial `platform_admin` account once from `PLATFORM_ADMIN_*` env vars
  - `npm run lint` — Run `oxlint src tests`
  - `npm run format` / `npm run format:check` — Prettier formatting checks
  - `npm run check:size` — Fail if any `.js` file in `server/src/` exceeds 400 lines
  - `npm test` — Run `node --test tests/*.test.js` without requiring a live MongoDB connection
  - `npm run test:integration` — Run `mongodb-memory-server` integration tests in `tests/integration/*.test.js`
  - `npm run ci` — Run `lint`, `format:check`, `check:size`, and `test` in sequence

## 5. Requirements & Implementation Plan
- **Data Fields & Permissions:** `docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md`.
- **Milestone Plan & API Matrix:** `docs/implementation/README.md` (`M1`–`M12`) and `docs/implementation/M12-API-PERMISSIONS.md`.

## 6. AI Implementation Workflow
1. Read `docs/implementation/README.md` and the target task file `docs/implementation/M<n>/M<n>-T<k>.md`.
2. Verify all task dependencies are `Completed`.
3. Implement **only** that task's scope.
4. Run `npm run ci` in `client/` (and root `npm run ci`) before marking a task `Completed`.
5. Update task status in both the task file and `docs/implementation/README.md`.
6. Report files changed, functionality implemented, and test results. Do not automatically start the next task.

## 7. Git Branch & PR Workflow
- **One branch per milestone:** Branch from an up-to-date `main` (e.g., `feature/m2-news-page`).
- **One commit per task or fix:** Never mix several unrelated fixes in one commit.
- **Fresh agent review:** Run a fresh agent review before every merge, and fix what it finds in separate commits.
- **Pull requests:** Use `.github/pull_request_template.md`, ensure CI passes, and verify before merging to `main`.
- **Never** push directly to `main` or merge without passing CI.

## 8. Coding & Architecture Rules
- **400-line limit:** Every `.js`, `.jsx`, and `.css` file in `client/src/` must stay under 400 lines.
- **No typed-in content in components:** All text, names, addresses, phone numbers, and lists live in `client/src/data/` using field names from `docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md`. Store dates as ISO strings (`YYYY-MM-DD`) and format only on display.
- **Services-only data access:** Components call `client/src/services/*` only; only `services/` may import from `data/`.
- **Reusable components:** Repeated markup (headings, links, cards, modals) belongs in `components/common/` or feature folders and is rendered with `.map()`.
- **Unique IDs & React keys:** Every record in `data/` must have a unique `id`. Always use `key={item.id}` — never array index `idx` for dynamic/filterable lists.
- **Images & logos:** No external image links (e.g., `googleusercontent.com`). Store compressed WebP images in `client/public/images/<section>/` (< 200 KB; hero < 150 KB), resolve paths via `mediaService.getImageUrl()`, and render through `SiteImage` (`loading="lazy"`, `decoding="async"`, `priority` for hero). Never display a logo or symbol of an organisation that hasn't given permission, even as a placeholder.
- **Contact form demo mode:** Never show a "received" success message unless the server confirmed persistence. In static/demo mode, display `"Demo mode: this message is not sent anywhere yet."`
- **Accessibility & reduced motion:** Respect `prefers-reduced-motion` in CSS and `useCarousel.js`. Provide a pause control for auto-moving tickers. Use native `<dialog>` (`showModal()`) for shared `Modal` focus management and `Escape` handling.
- **Permissions & hierarchy:** Enforce canonical `page.action` codes (`server/src/utils/permissionCatalog.js`) via `requirePermission` / `hasPermission`, never hardcode role-name checks on content routes, never allow self-edit or managing higher/peer accounts, and never allow delegating permissions the caller lacks (only `platform_admin` can grant `users.*`, `roles.*`, or `audit.*`).
- **Visibility & session rules:** `PUT /api/admin/:collection/:id` must strip `isVisible`; only `PATCH .../visibility` with `.hide` permission can show or hide items. Logout, password change, forgot-password reset, and admin password reset must increment `tokenVersion` to invalidate old JWTs. Password-reset and email-change verification codes require atomic MongoDB `$inc` 5-attempt lockouts and single-use consumption; `POST /api/auth/request-email-change` must reject with HTTP `503` when email transport is unconfigured.
- **Validation & relationship integrity:** Keep server `CMS_FIELD_LIMITS` (`server/src/utils/fieldLimits.js`) authoritative and exposed via `GET /api/admin/permissions`. Resolve Dojo Head Coach names dynamically from `Member` via `headCoachId` (no `headCoachName` on `Dojo`; keep published dojo enquiries hidden until complete), enforce 2-level `GalleryAlbum` nesting, and preserve delete integrity guards (`adminIntegrity.js`).
- **Upload security:** Keep Cloudinary upload folders server-controlled (`CLOUDINARY_UPLOAD_FOLDER`), ignore client `folder` / `X-Folder` values, return HTTP `400` on malformed `X-File-Name` headers, and verify `assetSafety.js` references before deleting Cloudinary assets.
- **Server conventions & testing:** Split `src/app.js` and `src/index.js`, validate startup config in `src/config/env.js` (`JWT_SECRET` 32+ chars, valid `MONGODB_URI`, `TRUST_PROXY` hop config), mount `cors({ origin: envConfig.clientUrl })`, set `express.json({ limit: '100kb' })`, keep all files in `client/src/` and `server/src/` `<= 400` lines (`check:size`), and keep both unit tests and `mongodb-memory-server` integration tests (`npm --prefix server run test:integration`) passing.

## 9. Definition of Done
A task is complete only when:
- `npm run ci` passes in `client/` and `server/` (and root `npm run ci` passes).
- Changes are verified on mobile and desktop viewports, in both light and dark mode.
- Handover and milestone files are updated in the same pull request as the code they describe (`docs/implementation/`, `docs/agent-handover/`).
