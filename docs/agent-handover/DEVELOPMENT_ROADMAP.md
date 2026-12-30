# Development Roadmap

1. **Completed (`M1`–`M11`):** Public website (`HomePage` + 8 lazy-loaded subpages + `NotFoundPage`), offline fallback data layer, Express 5 + Mongoose backend, idempotent `seed`, JWT auth + role hierarchy, and `/admin` CMS dashboard.
2. **Completed Hardening & Feature Fixes (`F2`–`F5`, Nested Gallery, Batch 1–4):**
   - **F2–F5:** Upcoming event filtering, strict `fetchWithFallback` API error propagation + `useAsyncData` Retry UI, Dojo `headCoachId` dynamic resolution + hidden enquiry publishing, 120s upload timeouts + client image resizing (`2000px` max, quality `0.8`), and `AlbumModal` selection/image synchronization.
   - **Nested Gallery Albums (Phases 1–3):** Two-level `parentAlbumId` schema, child/media deletion guards, hierarchical Admin UI, and URL-synced (`?album=`) Public Gallery navigation.
   - **Security & Configuration (`Batch 1`–`Batch 3`):** Atomic MongoDB `$inc` lockouts & single-use code consumption for password reset and email change, per-email + IP login rate limiting, validated `TRUST_PROXY`, canonical `GET /api/admin/permissions` catalog + field limits, `mongodb-memory-server` integration tests, centralized `env.js`, and shared Home `/public/home` request deduplication (`fetchPublicHome`).
   - **Maintainability & Testing (`Batch 4`):** Decomposed large admin forms/helpers, split oversized server test suites into reusable helpers, added `@testing-library/react` interaction tests, removed unused frontend exports, and added `M12-API-PERMISSIONS.md`.
3. **Production Deployment & Live QA:** Run final Render/Vercel + Atlas deployment checks (`docs/LAUNCH_READINESS.md`), verify live admin workflows, and confirm GitHub `main` branch protection.
