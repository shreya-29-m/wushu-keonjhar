# Handover State

- Branch: `refactor/batch-4-maintainability-tests` (from `main` at `ab29707`)
- Client (`client/`): React 19 + Vite 8 + Tailwind CSS v3 with `PageLayout`, eager `HomePage`, lazy-loaded subpages + `NotFoundPage` + `/admin/login` + `/admin`, `lib/api.js` (`VITE_API_URL`) with strict error propagation + Retry UI, unified `/public/home` in-flight deduplication (`fetchPublicHome`), modular admin subcomponents (`UserForm`, `RoleForm`, `GalleryVideoSection`, `collectionCrudHelpers`, `galleryMediaHelpers`), and `@testing-library/react` interaction tests (`adminInteractions.test.jsx`).
- Server (`server/`): Express 5 + Mongoose 9, startup env validation (`server/src/config/env.js`), 16 Mongoose schemas, atomic `$inc` password-reset and email-change lockouts, per-email + IP login rate limiting, validated `TRUST_PROXY`, canonical server permission catalog + field limits (`GET /api/admin/permissions`), modular admin routes, shared test helpers (`server/tests/helpers/*`), and `mongodb-memory-server` integration tests.
- Verification status:
  - Client CI (`$env:VITE_API_URL=" "; npm run ci`): `oxlint` (0 errors, 8 existing warnings), Prettier passed, `148` files in `client/src/` `<= 400` lines, `21` Vitest files / `98` tests passed, Vite build succeeded.
  - Server CI: `oxlint src tests` (0 errors, 0 warnings), Prettier passed, `58` files in `server/src/` `<= 400` lines, `75` `node:test` unit tests passed.
  - Integration (`npm --prefix server run test:integration`): `6` `mongodb-memory-server` tests passed.
- API & Permission Matrix: Documented in `docs/implementation/M12-API-PERMISSIONS.md`.
- Next engineering tasks: Independent code review of Batch 4 changes, merge to `main`, and execute live Render/Vercel deployment QA (`docs/LAUNCH_READINESS.md`).
