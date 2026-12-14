# Architecture Map

```text
client/src/main.jsx
  -> App.jsx (BrowserRouter + ScrollManager + Suspense + PageLayout)
     -> Navbar (ticker + Pause control) / Footer
     -> Eager: pages/HomePage.jsx -> features/home/*
     -> Lazy:  NewsPage, EventsPage, DojosPage, GalleryPage,
               AchievementsPage, MembersPage, FaqsPage, ContactPage, NotFoundPage
     -> components/common/* & components/cards/*
     -> hooks/useAsyncData.js & hooks/useCarousel.js
     -> services/*.js -> data/*.js & utils/{dateUtils,videoUtils}.js

server/src/index.js
  -> dotenv + connectDB(process.env.MONGODB_URI) -> app.listen(PORT)
server/src/app.js
  -> cors({ origin: process.env.CLIENT_URL })
  -> express.json({ limit: '100kb' })
  -> routes/health.js (GET /api/health)
  -> middleware/errorHandler.js (notFound, errorHandler)
server/tests/health.test.js
  -> Tests app.js (health, CORS, JSON limits, 404/errorHandler) without requiring a live MongoDB connection
```

The client currently uses the `services/` layer over static `data/` modules (including demo-mode `contactService.submitInquiry()`). Persistence is limited to the browser `localStorage` key `kdwa-theme`. Backend models, public APIs, and admin auth/CMS are planned for `M10`–`M11`.
