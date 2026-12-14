# Master Project Context

## Transfer Snapshot

- Repository: `shreya-29-m/wushu-keonjhar`
- Last merged `main` commit: `166655f` (PR #3)
- Product: public Keonjhar District Wushu Association (KDWA) website and planned MERN CMS.

The current implementation is a React 19 + Vite 8 + Tailwind CSS v3 + `react-router-dom` multi-page application in `client/` (Home page plus 8 lazy-loaded visitor pages and `NotFoundPage`), backed by an Express 5 + Mongoose 9 API foundation in `server/`. Legacy Stitch HTML notes are archived at `docs/archive/project_context_handover_memory.md` and do not describe the current React app.

## Current Capability

- Frontend reads all entity content through `client/src/services/*` over `client/src/data/*`, renders images with `SiteImage` (`client/public/images/<section>/*.webp`), respects `prefers-reduced-motion`, includes an announcement ticker Pause button, uses native `<dialog>` `Modal`, enforces honest Contact demo mode with email validation in `contactService.js`, and validates YouTube links for `youtube-nocookie.com` embeds.
- Server splits `src/app.js` (CORS + 100 KB JSON limit + `/api/health` + `middleware/errorHandler.js` JSON `notFound`/`errorHandler`) and `src/index.js`, with automated `/api/health` + middleware/error-handling tests in `server/tests/health.test.js`.

## Verification Baseline

- Client checks: `oxlint`, Prettier, 400-line size check, 14 Vitest tests, and Vite production build.
- Server checks: `oxlint src tests`, Prettier `format:check`, and 4 `node:test` integration/middleware tests against `src/app.js` without requiring a live MongoDB connection.
