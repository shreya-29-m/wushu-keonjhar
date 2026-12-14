# Development Roadmap

1. **Completed (`M1`–`M9`):** Home page, `React.lazy` routing, `PageLayout`, `SubpageBreadcrumb`, all 8 visitor subpages (`/news`, `/events`, `/dojos`, `/gallery`, `/achievements`, `/members`, `/faqs`, `/contact`), and `NotFoundPage`.
2. **Merged to `main` (`166655f`, PR #3):** Second-review items A, C, D, E and GitHub Actions CI verification (verify/enable `main` branch protection in GitHub Settings remains an admin check).
3. **Completed (`M10`–`M11` on `feature/m10-m11-backend-cms`):** Server middleware hardening, 13 Mongoose schemas, `/api/public/*` + `npm run seed`, rate-limited `POST /api/contact`, frontend `VITE_API_URL` client & fallbacks, JWT `/api/auth/*`, permission-guarded `/api/admin/*` CRUD/SiteConfig/Messages endpoints, and `/admin/login` + `/admin` CMS dashboard UI.
4. **Launch & Production Readiness:** Supply verified KDWA photography, YouTube highlight links, and formal sponsor/person permissions (`docs/LAUNCH_READINESS.md`), run `npm --prefix server run seed` against live MongoDB, verify `main` branch protection, and resolve open `?` CMS decisions (e.g., Cloudinary upload wiring, `users`/`roles` management UI).
