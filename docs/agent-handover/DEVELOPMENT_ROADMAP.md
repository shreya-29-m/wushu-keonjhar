# Development Roadmap

1. **Completed (`M1`–`M9`):** Home page, `React.lazy` routing, `PageLayout`, `SubpageBreadcrumb`, all 8 visitor subpages (`/news`, `/events`, `/dojos`, `/gallery`, `/achievements`, `/members`, `/faqs`, `/contact`), and `NotFoundPage`.
2. **Current Polish (`fix/second-repo-review`):** Complete second-review items (Item A: handover/docs sync, Item C: server `oxlint` & Prettier, Item D: remove `ComingSoonPage.jsx` & validate email in `contactService.js`, Item E: remove IOC/World Games/IOA Olympic rings), then confirm CI & `main` branch protection on GitHub (Item F).
3. **Backend Phase (`M10-T1`–`M10-T5`):** Finalize `M10` database schemas, public `GET` APIs, idempotent seed script, and rate-limited `POST /api/contact`.
4. **Integration & CMS (`M10-T6` → `M11`):** Connect client `services/` to live backend endpoints, then build admin authentication, role/permission enforcement, and CMS dashboard UI (once remaining open decisions in `docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md` are confirmed).
