# Architecture Map

```text
client/src/main.jsx
  -> App.jsx (BrowserRouter + ScrollManager + Suspense + PageLayout)
     -> Navbar (ticker + Pause control) / Footer
     -> Eager: pages/HomePage.jsx -> features/home/*
     -> Lazy:  NewsPage, EventsPage, DojosPage, GalleryPage,
               AchievementsPage, MembersPage, FaqsPage, ContactPage,
               admin/AdminLoginPage, admin/AdminDashboardPage, NotFoundPage
     -> components/common/*, components/cards/* & components/admin/*
     -> hooks/useAsyncData.js, useCarousel.js & usePublicResource.js
     -> services/*.js -> lib/api.js (VITE_API_URL) with fallback to data/*.js

server/src/index.js
  -> dotenv + connectDB(process.env.MONGODB_URI) -> app.listen(PORT)
server/src/app.js
  -> cors({ origin: process.env.CLIENT_URL })
  -> express.json({ limit: '100kb' })
  -> routes/health.js (GET /api/health)
  -> routes/public.js -> services/publicDataService.js (GET /api/public/*)
  -> routes/contact.js + middleware/rateLimit.js (POST /api/contact)
  -> routes/auth.js + middleware/auth.js (POST /api/auth/login, /change-password, GET /me)
  -> routes/adminSiteConfig.js, adminContent.js, adminMessages.js (/api/admin/*)
  -> middleware/errorHandler.js (notFound, errorHandler)
server/src/models/* & server/src/seed/*
  -> 13 Mongoose schemas + idempotent baseline seed script (npm run seed)
server/tests/*.test.js
  -> 25 tests validating models and routes without requiring a live MongoDB connection
```

The client reads public data from `/api/public/*` and posts inquiries to `POST /api/contact` when `VITE_API_URL` is configured, automatically falling back to static `data/` modules (and explicit Contact demo mode) when running without a backend server. Admin auth tokens use `kdwa-admin-token` and theme preference uses `kdwa-theme`.
