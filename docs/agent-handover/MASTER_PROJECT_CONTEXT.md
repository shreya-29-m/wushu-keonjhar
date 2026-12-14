# Master Project Context

## Transfer Snapshot

- Repository: `shreya-29-m/wushu-keonjhar`
- Last merged `main` commit: `166655f` (PR #3)
- Product: public Keonjhar District Wushu Association (KDWA) website and planned MERN CMS.

The current implementation is a React 19 + Vite 8 + Tailwind CSS v3 + `react-router-dom` multi-page application in `client/` (Home page plus 8 lazy-loaded visitor pages, `/admin/login`, `/admin` CMS dashboard, and `NotFoundPage`), backed by an Express 5 + Mongoose 9 REST API in `server/`. Legacy Stitch HTML notes are archived at `docs/archive/project_context_handover_memory.md` and do not describe the current React app.

## Current Capability

- Frontend reads through `client/src/services/*` backed by `lib/api.js` (`VITE_API_URL`) with offline fallback to `client/src/data/*`, renders images with `SiteImage`, respects `prefers-reduced-motion`, includes a ticker Pause button and `<dialog>` `Modal`, runs Contact live submission / honest demo mode with email validation, and provides permission-gated `/admin` CMS tabs.
- Server splits `src/app.js` and `src/index.js`, defines 13 Mongoose schemas (`SiteConfig`, `Testimonial`, `NewsItem`, `EventItem`, `FaqItem`, `Dojo`, `GalleryAlbum`, `GalleryMedia`, `Achievement`, `Member`, `Sponsor`, `ContactMessage`, `AdminUser`), exposes `/api/public/*`, rate-limited `/api/contact`, JWT `/api/auth/*`, and permission-checked `/api/admin/*` CRUD/SiteConfig/Messages routes, plus `npm run seed`.

## Verification Baseline

- Client checks: `oxlint` (`0` warnings/errors), Prettier, 400-line size check (`82` files), `21` Vitest tests, and Vite production build.
- Server checks: `oxlint src tests` (`0` warnings/errors), Prettier `format:check`, and `25` `node:test` tests validating models and routes against `src/app.js` without requiring a live MongoDB connection.
