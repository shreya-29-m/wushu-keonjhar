# API Endpoints & Permission Reference

Canonical reference for all HTTP routes registered in [server/src/app.js](../../server/src/app.js) and permission checks enforced on the server.

## 1. Public & Health Endpoints

| Method | Path | Rate Limit / Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns `{ status: 'ok', database, timestamp }`. |
| `GET` | `/api/public/home` | Public | Returns `{ siteConfig, stats, liveUpdates, testimonials, latestNews, upcomingEvents, galleryPreviewAlbums, videoHighlights, achievementsSummary, leadership, sponsorsPreview, faqsPreview }`. |
| `GET` | `/api/public/news` | Public | Supports `category`, `month`, `query`. |
| `GET` | `/api/public/events` | Public | Supports `eventType`, `ageCategory`, `query`. |
| `GET` | `/api/public/dojos` | Public | Supports `onlyDojosPage=true`. Resolves `headCoachName` from `Member` and never exposes `internalCoachNote`. |
| `GET` | `/api/public/gallery` | Public | Supports `albumId`, `mediaType`. Supports 2-level album hierarchy + parent aggregation. |
| `GET` | `/api/public/achievements` | Public | Supports `tier`, `ageCategory`. |
| `GET` | `/api/public/members` | Public | Supports `roleCategory`. |
| `GET` | `/api/public/faqs` | Public | Supports `topic`, `query`. |
| `GET` | `/api/public/sponsors` | Public | Returns `{ sponsors }`. |
| `POST` | `/api/contact` | IP rate-limited (5 / window) | Validates topic dynamically against `SiteConfig.inquiryTopics` and persists `ContactMessage`. |
| `POST` | `/api/dojo-requests` | IP rate-limited (5 / window) | Saves public dojo listing enquiry (`DojoRequest`). |

## 2. Authentication & Account Security (`/api/auth`)

| Method | Path | Access | Notes |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public (IP + per-email lockout) | Verifies credentials, active status, returns signed JWT + sanitized user (`mustChangePassword`). |
| `POST` | `/api/auth/logout` | `requireAuth` | Atomically increments `tokenVersion` to invalidate issued JWTs. |
| `GET` | `/api/auth/me` | `requireAuth` | Returns current authenticated user profile. |
| `POST` | `/api/auth/change-password` | `requireAuth` | Verifies current password, rejects reuse, increments `tokenVersion`, returns fresh JWT. |
| `POST` | `/api/auth/request-email-change` | `requireAuth` | Confirms current password + uniqueness and mails 6-digit verification code. |
| `POST` | `/api/auth/confirm-email-change` | `requireAuth` | Atomic `$inc` 5-attempt lockout + single-use consumption updating `email`. |
| `POST` | `/api/auth/forgot-password/request` | Rate-limited | Enumeration-safe generic `200`; mails 6-digit code (`passwordResetCodeHash`). |
| `POST` | `/api/auth/forgot-password/verify` | Rate-limited | Atomic `$inc` 5-attempt lockout (`passwordResetAttempts`); clears code on lockout. |
| `POST` | `/api/auth/forgot-password/reset` | Rate-limited | Single-use code consume + password reuse check + atomic `$inc: { tokenVersion: 1 }`. |
| `POST` | `/api/auth/platform-recovery` | Strict rate limiter | Validates `PLATFORM_RECOVERY_KEY` (timing-safe) for `platform_admin` accounts only. |

## 3. Admin Content & CMS (`/api/admin`)

All `/api/admin/*` routes require `requireAuth` (valid active JWT matching current `tokenVersion`). `platform_admin` bypasses individual permission checks.

### Collection CRUD (`/api/admin/:collection`)

Collections (`COLLECTION_DEFS` in `adminContent.js`):
`news`, `events`, `dojos`, `gallery-albums`, `gallery-media`, `achievements`, `members`, `sponsors`, `faqs`, `testimonials`.

| Method | Route | Required Permission |
|---|---|---|
| `GET` | `/api/admin/:collection` | `<prefix>.view` (for `gallery-media`: `photos.view` or `videos.view`; filtered per media type) |
| `POST` | `/api/admin/:collection` | `<prefix>.create` (`photos.create` or `videos.create` for `gallery-media`); `.hide` required to override `isVisible` |
| `PUT` | `/api/admin/:collection/:id` | `<prefix>.edit` (`photos.edit` or `videos.edit`); ignores `isVisible` |
| `PATCH` | `/api/admin/:collection/:id/visibility` | `<prefix>.hide` (`photos.hide` or `videos.hide`); validates Dojo completeness before showing |
| `DELETE` | `/api/admin/:collection/:id` | `<prefix>.delete` (`photos.delete` or `videos.delete`); enforces Member Head Coach / Parent Album integrity |

### Media Upload (`/api/admin/media/*`)

| Method | Route | Required Permission |
|---|---|---|
| `GET` | `/api/admin/media/cloudinary-status` | Any of `photos.view`, `gallery.view`, `branding.view`, `videos.view`, or content upload permission |
| `GET` | `/api/admin/media/library` | Any of `photos.view`, `gallery.view`, or content upload permission |
| `POST` | `/api/admin/media/upload-photo` | Matches `purpose`: `gallery`, `branding` (`branding.edit`), or `content` |
| `POST` | `/api/admin/media/upload-video` | `videos.create` or `videos.edit` |

### SiteConfig (`/api/admin/site-config`)

| Method | Route | Required Permission |
|---|---|---|
| `GET` | `/api/admin/site-config` | `requireAuth` (sections filtered by `*.view`; `platformSettings` restricted to `platform_admin`) |
| `PUT` | `/api/admin/site-config/:section` | `branding.edit`, `navbar.edit`, `footer.edit`, `hero.edit`, `athletes.edit`, `about.edit`, `members.edit`, `contact.edit`; `platformSettings` requires `platform_admin` |

### Dojo Requests, Messages, Users, Roles, Audit & Permissions

| Method | Route | Required Permission |
|---|---|---|
| `GET` | `/api/admin/dojo-requests` | `dojos.view` |
| `PUT` | `/api/admin/dojo-requests/:id` | `dojos.edit` |
| `PATCH` | `/api/admin/dojo-requests/:id/status` | `dojos.edit` |
| `POST` | `/api/admin/dojo-requests/:id/publish` | `dojos.create` (creates hidden incomplete draft) |
| `DELETE` | `/api/admin/dojo-requests/:id` | `dojos.delete` |
| `GET` | `/api/admin/messages` | `messages.view` |
| `DELETE` | `/api/admin/messages/:id` | `messages.delete` |
| `GET` | `/api/admin/audit-logs` | `audit.view` |
| `GET` | `/api/admin/permissions` | `requireAuth` (returns `assignablePermissions`, `grantablePermissions`, `categories`, `hierarchy`, `fieldLimits`) |
| `GET` | `/api/admin/roles` | `roles.view` |
| `POST` | `/api/admin/roles` | `roles.create` (delegation bounded to caller privileges) |
| `PUT` | `/api/admin/roles/:id` | `roles.edit` (system roles require `platform_admin`) |
| `DELETE` | `/api/admin/roles/:id` | `roles.delete` (supports `?reassignToRoleId=`) |
| `GET` | `/api/admin/users` | `users.view` |
| `GET` | `/api/admin/users/role-options` | Any of `users.view`, `users.create`, `users.edit`, `roles.view` |
| `POST` | `/api/admin/users` | `users.create` |
| `PUT` | `/api/admin/users/:id` | `users.edit` (blocks self-edit and higher/peer tampering) |
| `PATCH` | `/api/admin/users/:id/visibility` | `users.hide` |
| `POST` | `/api/admin/users/:id/reset-password` | `users.edit` |
| `DELETE` | `/api/admin/users/:id` | `users.delete` |

## 4. Server Environment Variables (`server/src/config/env.js`)

- Required in non-test environments (`validateStartupEnv`): `MONGODB_URI` (`mongodb://` or `mongodb+srv://`), `JWT_SECRET` (minimum `32` characters).
- Runtime & CORS/proxy (`getEnvConfig`): `NODE_ENV` (default `'development'`), `PORT` (default `4000`), `CLIENT_URL` (default `undefined`), `TRUST_PROXY` (default `false`; accepts `'true'`, `'false'`, or non-negative integer hop count).
- Auth & email recovery: `JWT_EXPIRES_IN` (default `'8h'`), `PLATFORM_RECOVERY_KEY` (optional), `RESEND_API_KEY` (optional), `RESEND_FROM_EMAIL` (optional).
- Cloudinary uploads: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional), `CLOUDINARY_UPLOAD_FOLDER` (default `'kdwa-gallery'`).
