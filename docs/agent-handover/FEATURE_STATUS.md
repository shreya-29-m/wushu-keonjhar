# Feature Status

| Feature | Status | Evidence |
|---|---|---|
| Home page & shared shell (`PageLayout`, `Navbar`, ticker Pause, `Footer`) | COMPLETE | `client/src/App.jsx`, `PageLayout.jsx`, `Navbar.jsx`, `features/home/*` |
| Client routing (`/` + 8 visitor subpages + `NotFoundPage`) with `React.lazy` | COMPLETE | `client/src/App.jsx`, Vite production code-split chunks |
| Data separation & `services/` layer (`useAsyncData`, ISO dates, unique IDs) | COMPLETE | `client/src/data/*`, `client/src/services/*`, `dataIntegrity.test.js`, `services.test.js` |
| Reusable UI & domain cards (`common/`, `cards/`) | COMPLETE | `Button`, `EmptyState`, `Modal` (`<dialog>`), `NavLink`, `SectionHeading`, `SiteImage`, `*Card` |
| Local compressed WebP media + `mediaService.getImageUrl()` | COMPLETE | `client/public/images/<section>/*.webp`, `mediaService.js` |
| Reduced motion & keyboard accessibility | COMPLETE | `useCarousel.js`, `index.css`, `Navbar.jsx` ticker Pause, native `<dialog>` `Modal` |
| Honest Contact demo mode, email validation & YouTube embed helper | COMPLETE | `ContactSection.jsx`, `contactService.js`, `videoUtils.js` |
| Server foundation (`app.js`, CORS, 100 KB limit, `oxlint`/Prettier, tests) | COMPLETE | `server/src/app.js`, `server/src/index.js`, `server/package.json`, `server/tests/health.test.js` |
| Backend public APIs, models & Admin CMS (`M10`–`M11`) | PENDING | Planned in `docs/implementation/M10` & `M11` |
