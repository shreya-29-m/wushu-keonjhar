# Feature Status

| Feature | Status | Evidence |
|---|---|---|
| Home page & shared shell (`PageLayout`, `Navbar`, ticker Pause, `Footer`) | COMPLETE | `client/src/App.jsx`, `PageLayout.jsx`, `Navbar.jsx`, `features/home/*` |
| Client routing (`/` + 8 visitor subpages + `NotFoundPage`) with `React.lazy` | COMPLETE | `client/src/App.jsx`, Vite production code-split chunks |
| Data separation & `services/` layer (`useAsyncData`, ISO dates, unique IDs) | COMPLETE | `client/src/data/*`, `client/src/services/*`, `dataIntegrity.test.js`, `services.test.js` |
| Reusable UI & domain cards (`common/`, `cards/`) | COMPLETE | `Button`, `EmptyState`, `Modal` (`<dialog>`), `NavLink`, `SectionHeading`, `SiteImage`, `*Card` |
| Local compressed WebP media + `mediaService.getImageUrl()` | COMPLETE | `client/public/images/<section>/*.webp`, `mediaService.js` |
| Reduced motion & keyboard accessibility | COMPLETE | `useCarousel.js`, `index.css`, `Navbar.jsx` ticker Pause, native `<dialog>` `Modal` |
| Live API integration (`lib/api.js`, `usePublicResource`, fallback) | COMPLETE | `client/src/lib/api.js`, `client/src/services/*`, `client/src/tests/api.test.js` |
| Backend models, `/api/public/*`, seed script & rate-limited `/api/contact` (`M10`) | COMPLETE | `server/src/models/*`, `routes/public.js`, `routes/contact.js`, `seed/seedData.js` |
| JWT Auth, permission-guarded `/api/admin/*` APIs & `/admin` CMS UI (`M11`) | COMPLETE | `routes/auth.js`, `adminContent.js`, `adminSiteConfig.js`, `adminMessages.js`, `pages/admin/*`, `tests/admin.test.js` |
