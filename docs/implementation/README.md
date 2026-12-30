# Keonjhar District Wushu Association — Implementation Plan

> **Hierarchy:** `Milestones → Tasks → Subtasks → Sub-subtasks`
> **Convention:** `M<milestone>-T<task>` · Subtask: `M<milestone>-T<task>.<subtask>` · Sub-subtask: `M<milestone>-T<task>.<subtask>.<subsubtask>`
> **Immediate Priority:** **M1–M12** (public site, CMS, security hardening, nested gallery, centralized permissions/limits, integration tests, and maintainability cleanup) are implemented. See [M12-API-PERMISSIONS.md](M12-API-PERMISSIONS.md) for the complete API & permissions matrix, and proceed next to live launch readiness (`docs/LAUNCH_READINESS.md`, `docs/IMAGE_PLACEHOLDERS.md`).

---

## Project Overview
- **Frontend (`client/`, `localhost:5173`):** React 19 + Vite 8 + Tailwind CSS v3 with `React.lazy` subpages, strict API error/Retry handling (`useAsyncData`), shared `/public/home` in-flight deduplication (`fetchPublicHome`), nested gallery album URL navigation, decomposed modular CMS panels (`UsersPanel`/`UserForm`, `RolesPanel`/`RoleForm`, `GalleryMediaPanel`/`GalleryMediaForm`/`GalleryVideoSection`), Cloudinary uploads with 120s timeout + client image resizing, and Vitest + `@testing-library/react` tests.
- **Backend (`server/`, `localhost:4000`):** Express 5 + Mongoose 9 with centralized startup validation (`server/src/config/env.js`), 16 Mongoose schemas, `/api/public/*`, `/api/contact`, `/api/dojo-requests`, atomic auth recovery & email-change lockouts (`/api/auth/*`), canonical server permission catalog + field limits (`/api/admin/permissions`), modular `/api/admin/*` routes, `node:test` unit suites, and `mongodb-memory-server` integration tests.
- **Specification:** `docs/requirements/KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md` + Stitch 8-screen prototype.

---

## Milestones & Task Breakdown

### Public Website – Frontend

#### M1 – Home Page & Shared Shell
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M1-T1` | Design System, Tailwind Tokens & Dark Mode | None | Completed |
| `M1-T2` | Shared Layout Chrome — Navbar, Ticker & Footer | `M1-T1` | Completed |
| `M1-T3` | Hero, About Wushu/KDWA, Testimonials & FAQs | `M1-T1` | Completed |
| `M1-T4` | Interactive Home Sections (News, Dojos, Events, Videos, Achievements, Leadership, Sponsors, Contact) | `M1-T1` | Completed |
| `M1-T5` | Client Routing (`react-router-dom`) & Subpage Breadcrumb Chrome | `M1-T2` | Completed |

#### M2 – News Page (`/news`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M2-T1` | News Page Structure, Breadcrumb & Data Model | `M1-T5` | Completed |
| `M2-T2` | Date-Wise News & Latest News Cards | `M2-T1` | Completed |
| `M2-T3` | Search, Date/Category Filters, Responsive Layout & Testing | `M2-T2` | Completed |

#### M3 – Events Page (`/events`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M3-T1` | Events Page Structure, Breadcrumb & Data Model | `M1-T5` | Completed |
| `M3-T2` | Event Cards with Age-Category Badges & Schedule Details | `M3-T1` | Completed |
| `M3-T3` | Event Type & Age-Category Filters, Responsive Layout & Testing | `M3-T2` | Completed |

#### M4 – Dojos & Training Page (`/dojos`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M4-T1` | Dojos Page Structure, Breadcrumb & Data Model | `M1-T5` | Completed |
| `M4-T2` | Dojo Cards, Timings & Embedded SVG Mini-Maps | `M4-T1` | Completed |
| `M4-T3` | Center Filter, Interactive Dojo Map Modal, Responsive Layout & Testing | `M4-T2` | Completed |

#### M5 – Gallery Page (`/gallery`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M5-T1` | Gallery Page Structure, Albums Strip & Data Model | `M1-T5` | Completed |
| `M5-T2` | Media Grid, Album/Type Filters & Auto-Symmetry | `M5-T1` | Completed |
| `M5-T3` | Unified Event Album Viewer Modal (`#album-modal`), Responsive Layout & Testing | `M5-T2` | Completed |

#### M6 – Achievements Page (`/achievements`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M6-T1` | Achievements Page Structure, Medal Summary & Data Model | `M1-T5` | Completed |
| `M6-T2` | Achievement Cards (Player Info, Competition Level & Medal Display) | `M6-T1` | Completed |
| `M6-T3` | Level & Age-Category Filters, Search, Responsive Layout & Testing | `M6-T2` | Completed |

#### M7 – Members Page (`/members`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M7-T1` | Members Page Structure, Leadership Hierarchy Tree & Data Model | `M1-T5` | Completed |
| `M7-T2` | Member Directory Cards & Role Filters | `M7-T1` | Completed |
| `M7-T3` | Supported By / Affiliated Bodies Strip, Responsive Layout & Testing | `M7-T1` | Completed |

#### M8 – FAQs Page (`/faqs`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M8-T1` | FAQs Page Structure, Topic Categories & Data Model | `M1-T5` | Completed |
| `M8-T2` | Categorized FAQ Accordions, Search/Filter, Responsive Layout & Testing | `M8-T1` | Completed |

#### M9 – Contact Page / Section (`/contact` & `#contact`)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M9-T1` | Contact Page Route & PRD Field Alignment (Split Email/Phone, HQ Details) | `M1-T5` | Completed |
| `M9-T2` | Inquiry Topic Dropdown, Validation, Responsive Layout & Testing | `M9-T1` | Completed |

---

### Backend & CMS

#### M10 – Backend, Database & API Development (`server/` + integration)
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M10-T1` | Mount Existing `cors`, JSON Limits, Error Handling & Verify `/api/health` | None | Completed |
| `M10-T2` | Mongoose Schemas: SiteConfig, Testimonials, News, Events & FAQs | `M10-T1` | Completed |
| `M10-T3` | Mongoose Schemas: Dojos, Gallery, Achievements, Members & Sponsors | `M10-T1` | Completed |
| `M10-T4` | Public Read (`GET`) REST Endpoints & Idempotent Seed Script | `M10-T2`, `M10-T3` | Completed |
| `M10-T5` | Contact Inquiry (`POST /api/contact`) & Admin Inbox Schema | `M10-T1` | Completed |
| `M10-T6` | Frontend API Client (`VITE_API_URL`) & Live API Integration | `M2`–`M9`, `M10-T4`, `M10-T5` | Completed |

#### M11 – CMS, Admin Dashboard, Authentication & Permissions
| Task ID | Title | Dependencies | Status |
|---|---|---|---|
| `M11-T1` | Admin Auth (`bcryptjs` + `jsonwebtoken`) & Role/Permission Guard | `M10-T1` | Completed |
| `M11-T2` | Protected Admin CRUD APIs, Dropdown Editors & Inbox Endpoints | `M10-T2`, `M10-T3`, `M10-T5`, `M11-T1` | Completed |
| `M11-T3` | Admin Dashboard UI (`/admin`, `/admin/login`) & Inbox Management | `M10-T6`, `M11-T2` | Completed |

---

## Implementation Order & Parallelism
1. **Completed (`M1`–`M9`):** Client routing (`react-router-dom`), `PageLayout`, `SubpageBreadcrumb`, and all 8 visitor subpages (`M2` through `M9`) plus `NotFoundPage` are built and verified.
2. **Completed (`M10`–`M11`):** Mongoose schemas, `/api/public/*` + `npm run seed`, rate-limited `POST /api/contact`, frontend API/fallback integration, JWT auth & permission guards, protected `/api/admin/*` routes, and `/admin/login` + `/admin` CMS dashboard UI are implemented and tested in CI.

---

## AI Implementation Workflow
When instructed (e.g. **"Implement M2-T1"**):
1. Open `docs/implementation/README.md` and locate the milestone & task.
2. Read `docs/implementation/M<n>/M<n>-T<k>.md`.
3. Verify all dependencies are `Completed` and inspect existing code.
4. Implement **only** that task (and its subtasks).
5. Run its testing and verification requirements (`npm run build`, `npm run lint`, UI/API checks).
6. Update the task status in both the task file and `README.md`.
7. Report files changed, functionality implemented, and test results. Do not automatically proceed to the next task.
