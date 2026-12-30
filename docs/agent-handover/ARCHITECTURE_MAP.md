# Architecture Map

```text
client/src/main.jsx
  -> App.jsx (BrowserRouter + ScrollManager + Suspense + PageLayout)
     -> Navbar (ticker + Pause control) / Footer
     -> Eager: pages/HomePage.jsx -> features/home/*
     -> Lazy:  NewsPage, EventsPage, DojosPage, GalleryPage,
               AchievementsPage, MembersPage, FaqsPage, ContactPage,
               admin/AdminLoginPage, admin/AdminDashboardPage, NotFoundPage
     -> components/common/*, components/cards/*, components/gallery/*
     -> components/admin/* (CollectionCrudPanel + collectionCrudHelpers, UsersPanel + UserForm,
                            RolesPanel + RoleForm, GalleryMediaPanel + GalleryMediaForm + GalleryVideoSection)
     -> hooks/useAsyncData.js, useAdminPermissions.js, useCarousel.js, useFormDraft.js, usePublicResource.js
     -> services/*.js -> siteConfigService.fetchPublicHome() (shared GET /api/public/home deduplication)
                      -> lib/api.js (VITE_API_URL + AbortController timeouts) with offline data/*.js fallback

server/src/index.js
  -> dotenv + getEnvConfig() + validateStartupEnv() -> connectDB(envConfig.mongoUri) -> app.listen(envConfig.port)
server/src/app.js
  -> resolveTrustProxy(envConfig.trustProxy) + cors({ origin: envConfig.clientUrl })
  -> express.json({ limit: '100kb' }) (with 7mb photo upload / 100mb raw video upload overrides)
  -> routes/health.js (GET /api/health)
  -> routes/public.js -> services/publicDataService.js (GET /api/public/*)
  -> routes/contact.js + routes/dojoRequests.js + middleware/rateLimit.js
  -> routes/auth.js + routes/authRecovery.js + utils/authSecurityHelpers.js (/api/auth/*)
  -> routes/adminSiteConfig.js, adminContent.js, adminGalleryMedia.js, adminMessages.js,
            adminDojoRequests.js, adminUsersRoles.js, adminRoles.js, adminAudit.js (/api/admin/*)
  -> utils/permissionCatalog.js, utils/fieldLimits.js, middleware/errorHandler.js
server/src/models/* & server/src/seed/*
  -> 16 Mongoose schemas + idempotent baseline seed & SiteConfig/Gallery migrations
server/tests/*.test.js & server/tests/integration/*.test.js
  -> Unit tests with shared helpers (server/tests/helpers/*) + real mongodb-memory-server integration suite
```

All API routes and required permission strings are cataloged in [M12-API-PERMISSIONS.md](../implementation/M12-API-PERMISSIONS.md). Admin auth tokens use `kdwa-admin-token` and theme preference uses `kdwa-theme`.
