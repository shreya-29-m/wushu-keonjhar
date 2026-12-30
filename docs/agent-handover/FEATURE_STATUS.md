# Feature Status

| Feature | Status | Evidence |
|---|---|---|
| Home page & shared shell (`PageLayout`, `Navbar`, ticker Pause, `Footer`) | COMPLETE | `client/src/App.jsx`, `PageLayout.jsx`, `Navbar.jsx`, `features/home/*` |
| Client routing (`/` + 8 visitor subpages + `NotFoundPage`) with `React.lazy` | COMPLETE | `client/src/App.jsx`, Vite production code-split chunks |
| Data separation & deduplicated Home API (`useAsyncData`, `fetchPublicHome`) | COMPLETE | `client/src/services/siteConfigService.js`, `client/src/hooks/useAsyncData.js`, `homeDeduplication.test.js` |
| API failure handling with inline error + Retry (`useAsyncData.retry`) | COMPLETE | `client/src/lib/api.js`, subpages & Home sections, `api.test.js`, `errorRetryUi.test.js` |
| Upcoming/Ongoing vs Completed Events (`endDate \|\| startDate < today`) | COMPLETE | `server/src/services/publicDataService.js`, `client/src/services/eventService.js` |
| Reusable UI & domain cards (`common/`, `cards/`) | COMPLETE | `Button`, `EmptyState`, `Modal` (`<dialog>`), `NavLink`, `SectionHeading`, `SiteImage`, `*Card` |
| Local compressed WebP assets & Cloudinary image/video uploads + 120s upload timeout | COMPLETE | `client/public/images/*`, `CloudinaryImageUpload.jsx`, `CloudinaryVideoUpload.jsx`, `imageUtils.js` |
| Reduced motion & keyboard accessibility | COMPLETE | `useCarousel.js`, `index.css`, `Navbar.jsx` ticker Pause, native `<dialog>` `Modal` |
| Backend models, `/api/public/*`, `/api/dojo-requests`, idempotent `seed` | COMPLETE | `server/src/models/*`, `routes/public.js`, `routes/dojoRequests.js`, `seed/seedData.js` |
| Centralized env validation (`server/src/config/env.js`) | COMPLETE | `server/src/config/env.js`, `server/tests/envConfig.test.js` |
| Nested 2-level Gallery Albums hierarchy & Modal sync | COMPLETE | `GalleryAlbum.js`, `routes/adminContent.js`, `GalleryPage.jsx`, `AlbumModal.jsx` |
| Dojo dynamic `headCoachId` lookup & hidden draft publishing | COMPLETE | `Dojo.js`, `adminDojoRequests.js`, `publicDataService.js`, `DojoCard.jsx` |
| Auth hardening: atomic password-reset / email-change lockouts, per-email login limiter, `TRUST_PROXY` | COMPLETE | `routes/auth.js`, `routes/authRecovery.js`, `utils/authSecurityHelpers.js` |
| Server-canonical permission catalog (`GET /api/admin/permissions`) & centralized field limits | COMPLETE | `permissionCatalog.js`, `fieldLimits.js`, `useAdminPermissions.js`, `errorHandler.js` |
| Decomposed modular admin UI & React Testing Library interaction suite | COMPLETE | `UserForm.jsx`, `RoleForm.jsx`, `GalleryVideoSection.jsx`, `adminInteractions.test.jsx` |
| MongoDB Integration Test Suite (`mongodb-memory-server`) | COMPLETE | `server/tests/integration/mongoStores.test.js`, `mongoAuthConcurrency.test.js` |
