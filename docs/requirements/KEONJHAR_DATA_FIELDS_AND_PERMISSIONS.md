# Keonjhar District Wushu Association — Data Fields & Permissions

> Source: `keonjhar_PRD.pdf` (Day 4 Data Fields + Day 5 Permissions), Mentor Review PDF (`Repo_review_for_Shreya_(Keonjhar).pdf`), and agreed CMS rules.
> Scope: Frontend pages, admin-editable data fields, Platform Admin settings, and role-based permissions.
> This document is a plain-English reference for implementation and review.

---

## 1. Purpose

This document lists:

- Every frontend page and main section of the website.
- Platform Admin-only settings versus content blocks and collections managed according to assigned roles.
- Which fields are required.
- Which values are calculated automatically.
- The canonical permission codes (`page.action`) and CMS rules controlling access.

The **Platform Admin** holds every permission and manages association accounts, settings, and user roles. Other users receive only the permissions granted by their assigned roles.

---

## 2. Field Types and Conventions

Allowed field types:

Text · Long text · Number · Date · Image · Multiple images · Link · Choice · Multiple Choice · Yes/No

Conventions:

- Date and Time fields use click-to-select Date and Time pickers. No manual typing (time storage type in DB is marked `?` in §8).
- Dates in code/data are stored as ISO `YYYY-MM-DD` strings and formatted only on display.
- Every record in a `MANY items` collection carries a system-managed unique `id` (not admin-typed).
- Choice and Multiple Choice option lists are managed centrally through Dropdown Editors (unless noted as fixed in code).
- **Image Storage:** Current static frontend assets use local compressed `.webp` files in `client/public/images/<section>/` resolved through `mediaService.getImageUrl()`. In the future CMS backend (`M10`–`M11`), admin-uploaded images (`Image` and `Multiple images`) will be stored on **Cloudinary**.
- The admin never enters the same information twice. Shared contact details (`Office Address`, `Official Email`, `Official Phone`) are owned by Contact Details (§4.11) and reused automatically by the Footer (§4.1).
- The Home Page automatically pulls data from the main sections and does **not** have separate CMS screens or separate permissions for pulled previews.
- **ONE item** means a single fixed content block (`view` and `edit` permissions).
- **MANY items** means a collection of multiple records supporting all five CMS actions (`view`, `create`, `edit`, `hide`, `delete`), unless a rule specifies a restricted collection type (such as visitor-submitted message collections, which have only `view` and `delete`).
- **Visitor Messages (`messages`)** means a visitor-submitted collection (read-only submitted content; only `view` and `delete`).
- **Account** means CMS user/role administration (`users`, `roles`, and self-service `My account` for login, logout, and password change). For `users`, Hide/Show means turning a user account active/inactive without deleting it. The first **Platform Admin** account is provisioned on the server (no public sign-up page).
- **Hide/Show** is a CMS action controlled by `.hide` permissions, **not** a content data field (`Show on Website`, `Publish`, or `Status` fields must not be used as substitutes).
- **No approval workflow:** Entries do not require a separate approval step.

---

## 3. Frontend Pages and Main Sections

| Page / Section | Type | Notes |
|---|---|---|
| Global — Platform Settings | Platform Admin-Only | Association Logo, Sponsors Strip Visibility, Theme, Colours, Fonts, Layout, Home card-count settings |
| Global — Branding (Identity) | ONE item | Association Short Name, Subtitle, Full Name (Logo is Platform Admin-only) |
| Global — Navbar | ONE item (`navbar.view`, `navbar.edit`) | Single shared menu-label list for Desktop, Mobile, and Footer Quick Links (routes and page targets fixed in code) |
| Global — Footer | ONE item | Short Intro and Copyright Line (reuses shared Office Address, Official Email, Official Phone from Contact) |
| Home Page | Multiple sections | Hero banner, counters, About blocks, Testimonials, plus auto-pulled previews |
| News Page | MANY items | News and live update posts |
| Events Page | MANY items | Upcoming events and camps (calendar entries derive from Events) |
| Dojos Page | MANY items | Affiliated dojos and training centres |
| Gallery Page (Albums, Photos, Videos) | MANY items | Albums collection, Photos collection, Videos collection |
| Achievements Page | MANY items | Championship medalists |
| Members Page | MANY items | Association members, coaches, officials |
| Sponsors / Supported By | MANY items | Supporting organizations (visibility via Hide/Show action) |
| FAQs Page | MANY items | Questions and answers |
| Contact Page & Section (`/contact`, `#contact`) | ONE item | Owns shared Office Address, Official Email, Official Phone, plus HQ Office Title, Office Hours, Map Pin Label (form topics fixed in code) |
| Contact Messages (`messages`) | Visitor Messages (`view`, `delete` only) | Read-only visitor contact messages with auto-recorded submission timestamp |
| CMS Administration — Users (`users`) | Account (`? — Actions TBD`) | Admin accounts and active/inactive state (first Platform Admin created on server; self-service `My account`) |
| CMS Administration — Roles (`roles`) | Account (`? — Actions TBD`) | Role definitions and assigned permission bundles |

---

## 4. Data Fields

### 4.1 Global / Shared Components & Platform Admin Settings

#### Platform Admin-Only Settings

> Managed exclusively by the **Platform Admin**. Association Admins and other roles cannot edit these settings.

| Setting | Type | Scope | Notes |
|---|---|---|---|
| Association Logo | Image | Global Navbar / Branding | Uploaded/configured by Platform Admin only |
| Show "Supported By / Sponsors" Strip | Yes/No | Global Sponsors Strip | Global toggle hiding/showing the entire strip |
| Theme, Colours, Fonts & Layout | Configuration | Global UI | Design system tokens and layout controls |
| Home Card-Count Settings | Number / Config | Home Page Previews | Controls how many items appear in Home preview sections |

#### Branding (Association Identity) — ONE item

| Field | Type | Required |
|---|---|---|
| Association Short Name | Text | Yes |
| Association Subtitle | Text | Yes |
| Association Full Name | Text | Yes |

*(Association Logo is Platform Admin-only, listed above.)*

#### Navbar — ONE item (`navbar.view`, `navbar.edit`)

| Field | Type | Required |
|---|---|---|
| Primary & More Menu Labels | Ordered Text Label List | Yes |

> Note: Stored **once** (`client/src/data/navigationData.js`) and shared across Desktop Navbar, Mobile Menu, and Footer Quick Links. CMS editing covers **menu labels only** — page routes, destinations, and structural navigation remain fixed in application code (`? — Requires confirmation` if reordering/adding external links is ever requested).

#### Footer — ONE item

| Field | Type | Required |
|---|---|---|
| Short Intro | Long text | Yes |
| Copyright Line | Text | Yes |

> Note: `Office Address`, `Official Email`, and `Official Phone` are owned by **Contact Details** (§4.11) and displayed automatically in the Footer without keeping duplicate records (`Footer.jsx` also displays `quickLinksTitle` and `contactOfficeTitle`; confirm in §8 whether section subheadings remain fixed in code).
> **Implementation Discrepancy (`M10`):** `client/src/data/siteConfigData.js` (`FOOTER_DATA`) currently holds `OFFICE_ADDRESS_LINES`, `officialEmail`, and `officialPhone`. In `M10`, move ownership of those contact fields to Contact data so Footer reads from `contact` as the single source of truth.

---

### 4.2 Home Page

#### Top Hero Banner — ONE item

| Field | Type | Required |
|---|---|---|
| Main Headline | Text | Yes |
| Short Intro | Long text | Yes |
| Background Photo | Image | Yes |
| First Button Text | Text | Yes |
| First Button Destination | Choice | Yes |
| Second Button Text | Text | Yes |
| Second Button Destination | Choice | Yes |

First Button Destination options:

- Events Page
- Dojos Page
- News Page
- Contact Section

Second Button Destination options:

- Dojos Page
- Events Page
- News Page
- Contact Section

> **Implementation Observation:** `topBadgeText` exists as an empty string (`''`) in `client/src/data/heroData.js`, but `HeroSection.jsx` does not render a top badge; therefore `Top Badge Text` is excluded from CMS fields so the admin is not given unrendered fields.

#### Active Athletes & Hero Counters — ONE item (`? — Requires confirmation`)

| Field | Type | Required |
|---|---|---|
| Active Athletes Count | Number | Yes |
| Show "+" Sign Next to Number | Yes/No | No |

Automatically derived from their respective collections (counting rules marked `?` where unresolved):

- Certified Coaches (`? — Requires confirmation`: currently derived in `siteConfigService.js` from `MEMBERS` via a frontend `isCertifiedCoach` flag not present in the original Day 4 PRD; confirm whether to retain `isCertifiedCoach` or derive from `Role Category`)
- Affiliated Dojos (currently derived in `siteConfigService.js` from `DOJOS.length`)
- Total Medals (`? — Requires confirmation`: `siteConfigService.js` currently calculates `ACHIEVEMENTS.length` across all tiers — `International`, `National`, and `State` — whereas `HeroSection.jsx` displays the counter label `"State & Natl. Medals"` from `heroData.js`; see §5 & §8)

> **Open Decision (`? — Requires confirmation`):** Whether `Active Athletes Count` remains a manually entered ONE-item field (`athletes.view`, `athletes.edit`) or should be auto-calculated from a future athlete collection.

#### About Wushu — ONE item

| Field | Type | Required |
|---|---|---|
| Section Heading | Text | Yes |
| Simple Explanation | Long text | Yes |
| Side Photo | Image | Yes |
| Style 1 Title | Text | Yes |
| Style 1 Explanation | Long text | Yes |
| Style 2 Title | Text | Yes |
| Style 2 Explanation | Long text | Yes |

#### About Keonjhar District Wushu — ONE item

| Field | Type | Required |
|---|---|---|
| Established Tag | Text | Yes |
| Section Heading | Text | Yes |
| Association Intro | Long text | Yes |
| Side Photo | Image | Yes |
| Photo Caption Title | Text | No |
| Photo Caption | Text | No |
| Purpose | Long text | Yes |
| Vision | Long text | Yes |
| Mission | Long text | Yes |

#### Testimonials — MANY items

| Field | Type | Required |
|---|---|---|
| Person Display Name | Text | Yes |
| Role | Choice | Yes |
| Testimonial | Long text | Yes |
| Display Order | Number | No |

Role options:

- Athlete
- Parent
- Coach
- Alumni
- Others

> **CMS Rule & Implementation Observation:** Testimonials have **no approval workflow step**; visibility is managed through the `testimonials.hide` (Hide/Show) action. `client/src/data/aboutData.js` and `siteConfigService.js` currently contain a legacy `approvedForPublication` property that must be aligned with Hide/Show visibility instead of approval. `AboutSection.jsx` renders only the quote, display name, and role (no photograph), so a `Photograph` field is omitted.

#### Home Page Sections Pulled Automatically

These Home Page sections do **not** have duplicate CMS forms or separate permissions. They pull directly from their main collections and inherit those collections' permissions:

- Latest News and Live Updates — from News Page (`news`)
- Explore Dojos, Map and Gallery — from Dojos Page (`dojos`) and Gallery Page (`gallery`, `photos`)
- Upcoming Events and Calendar — from Events Page (`events`)
- Video Highlights — automatically pulled from Gallery Page Videos (`videos`)
- Championship Medalists — from Achievements Page (`achievements`)
- Association Leadership Tree — from Members Page (`members`)
- Supported By / Sponsors Strip — from Sponsors (`sponsors`, with global strip toggle controlled by Platform Admin settings)
- Frequently Asked Questions Preview — from FAQs Page (`faqs`)

> **Open Decision (`? — Requires confirmation`):** Static section wrapper headings/subtitles on Home previews (such as `SPONSORS_STRIP_VISIBILITY.heading` `"Supported By:"` and `LEADERSHIP_SECTION_CONFIG` heading/subtitle) are currently defined in data files; confirm whether pulled-section headings stay fixed in code or are admin-editable.

---

### 4.3 News Page — MANY items

| Field | Type | Required |
|---|---|---|
| Headline | Text | Yes |
| Publish Date | Date | Yes |
| Category | Choice | Yes |
| Where to Show | Choice | Yes |
| Short Summary | Long text | Yes |
| Cover Photo | Image | Yes |
| Action Button Text | Text | No |
| Action Button Destination | Choice | No |

Category options:

- Facility
- Training
- Selection
- Admissions
- Announcement

Where to Show options (`? — Requires confirmation`: placement choice vs automatic Home latest-news preview + `news.hide`):

- Live Update + News Page
- Live Update Only
- News Page Only

Action Button Destination options:

- Dojos Page
- Events Page
- Gallery Page
- Achievements Page
- Contact Section

Note: Action Button Text and Action Button Destination work together. Fill both to show a button. If both are blank, no button is shown.

> **Implementation Observation & Open Decision (`? — Requires confirmation`):** `ANNOUNCEMENTS` in `client/src/data/siteConfigData.js` is currently stored separately from `NEWS_ITEMS` instead of deriving from News records. In `M10`, Live Updates must derive from `NEWS_ITEMS` so announcements are never entered twice. Also confirm whether the `Where to Show` placement field (`Live Update Only` / `News Page Only`) stays or if Home automatically shows the latest visible News items controlled only by `news.hide`.

---

### 4.4 Events Page — MANY items

| Field | Type | Required |
|---|---|---|
| Event Title | Text | Yes |
| Event Type | Choice | Yes |
| Age Category | Choice | Yes |
| Start Date | Date | Yes |
| End Date | Date | No |
| Start Time | Text / Time Picker (`?`) | Yes |
| End Time | Text / Time Picker (`?`) | No |
| Venue / Location | Text | Yes |
| Short Description | Long text | Yes |
| Event Photo | Image | Yes |
| Button Text | Text | Yes |
| Button Destination | Choice | Yes |

Event Type options:

- Championship
- Training Camp
- Showcase

Age Category options:

- Sub-Junior
- Junior
- Senior
- Combined (Sub-Junior, Junior and Senior)

Button Destination options:

- Contact Section
- Dojos Page
- Gallery Page
- News Page
- Achievements Page

> **Derived Calendar Entries:** The Home interactive Events Calendar (`calendarEntries` in `client/src/data/eventsData.js`, rendered by `EventsSection.jsx`) is **derived from Events records** (`Start Date` / `End Date`), **not** a separate CMS collection or manual admin list.

---

### 4.5 Dojos Page — MANY items

| Field | Type | Required |
|---|---|---|
| Dojo Name | Text | Yes |
| Town / Area | Choice | Yes |
| Head Coach | Choice (Member Reference) | Yes |
| Training Styles | Multiple Choice | Yes |
| Morning Start Time | Text / Time Picker (`?`) | No |
| Morning End Time | Text / Time Picker (`?`) | No |
| Evening Start Time | Text / Time Picker (`?`) | No |
| Evening End Time | Text / Time Picker (`?`) | No |
| Dojo Photo | Image | Yes |
| Full Address | Long text | Yes |
| Nearby Landmark | Text | No |
| Short Map Label | Text | Yes |

Town / Area options:

- Keonjhar Town
- Barbil
- Anandapur
- Joda
- Champua

Training Styles options:

- Taolu
- Sanda
- Weapons
- Taijiquan

> **Implementation Observation (`? — Requires confirmation`):** `client/src/data/dojosData.js` and `DojosSection.jsx` currently store `mapPinPos` (`{ left, top }`) and `pinLabel` per dojo to position pins on the illustrated Keonjhar district map. Confirm whether `mapPinPos` coordinates remain code-configured per Town/Area or should become admin-editable fields.

---

### 4.6 Gallery Page

#### Albums — MANY items

| Field | Type | Required |
|---|---|---|
| Album Name | Text | Yes |
| Album Cover Photo | Image | Yes |

#### Photos — MANY items

| Field | Type | Required |
|---|---|---|
| Album | Choice | Yes |
| Title | Text | Yes |
| Capture Date | Date | Yes |
| Short Caption | Text | No |
| Photo | Image | Yes |

#### Videos — MANY items (`? — Storage approach requires confirmation`)

| Field | Type | Required |
|---|---|---|
| Album | Choice | Yes |
| Title | Text | Yes |
| Capture Date | Date | Yes |
| Short Caption | Text | No |
| Video Cover Photo | Image | Yes |
| Video Link | Link (`?`) | Yes (`?`) |

Automatically calculated:

- Photos per Album (implemented in `galleryService.js`)
- Videos per Album (implemented in `galleryService.js`)
- Video Duration (`? — Requires confirmation`: currently entered manually as a string in `galleryData.js`; auto-extraction depends on confirmed video storage/embed approach)

> **Security, UI Parity & Implementation Observation:**
> - **Video Link & Storage (`?`):** `videoUtils.js` currently accepts only validated YouTube URLs rendered via `youtube-nocookie.com` embeds and rejects arbitrary external embed URLs. `VIDEO_HIGHLIGHTS` entries currently have `videoUrl: ''` (play buttons hidden) until real KDWA YouTube URLs are supplied, and the final video storage/link approach remains `? — Requires confirmation`.
> - **Unrendered Fields Removed:** `Full Description` and `Highlight as Large Card` are omitted because `GalleryPage.jsx` renders a uniform `aspect-[4/3]` grid and `AlbumModal.jsx` does not display them.
> - **Home Preview Rule:** Home Video Highlights pull automatically from the `Videos` collection (controlled by Platform Admin card-count setting and `videos.hide`) without a manual `Also Show in Home Video Highlights` toggle (unless curated pinning is explicitly confirmed in §8).

---

### 4.7 Achievements Page — MANY items

| Field | Type | Required |
|---|---|---|
| Athlete Name | Text | Yes |
| Age Category | Choice | Yes |
| Competition Level | Choice | Yes |
| Medal Won | Choice | Yes |
| Event / Championship Name | Text | Yes |
| Achievement Summary | Long text | Yes |
| Athlete Photo | Image | Yes |

Age Category options:

- Sub-Junior
- Junior
- Senior

Competition Level options:

- International
- National
- State

Medal Won options:

- Gold
- Silver
- Bronze

Automatically calculated:

- Total International medals / achievement records (`? — Requires confirmation`)
- Total National medals / achievement records (`? — Requires confirmation`)
- Total State medals / achievement records (`? — Requires confirmation`)

> **Implementation Observation:** `MILESTONE_COUNTERS` in `client/src/data/achievementsData.js` currently holds static summary numbers (`4`, `29`, `118`) rather than deriving totals from `ACHIEVEMENTS`.

---

### 4.8 Members Page — MANY items

| Field | Type | Required |
|---|---|---|
| Full Name | Text | Yes |
| Role Category | Choice | Yes |
| Official Title / Designation | Text | Yes |
| Reports To (For Hierarchy Tree) | Choice (Member Reference) | No |
| Assigned Dojo | Choice | No |
| Short Bio / Credentials | Long text | Yes |
| Profile Photo | Image | Yes |

Role Category options:

- Executive Board
- Head Coaches
- Referees and Judges

Notes:

- `Reports To` is selected from existing Members. Leave blank for the top head.
- `Assigned Dojo` is selected from the Dojos list.
- The Leadership Hierarchy Tree and Members Directory are built automatically (`memberService.getLeadershipHierarchy()`).
- **Implementation Observation:** `membersData.js` includes a boolean `isCertifiedCoach` flag used to calculate the Hero `Certified Coaches` counter; confirm whether this flag remains or if coaches derive directly from `Role Category`. All placeholder member names, bios, and photos require KDWA verification and consent before launch.

---

### 4.9 Supported By / Sponsors — MANY items

| Field | Type | Required |
|---|---|---|
| Organization Name | Text | Yes |
| Organization Logo | Image | Yes |

Note: Individual sponsor visibility is controlled via the CMS **Hide/Show** action (`sponsors.hide`), **not** a data field (`Show on Website`). Global strip visibility is a **Platform Admin-only setting** (§4.1).

> **Implementation & Legal Note:** `client/src/data/sponsorsData.js` currently uses a `showOnWebsite` boolean property that must be aligned with CMS Hide/Show visibility in M10–M11. Current entries in `client/public/images/sponsors/` (including Olympic rings `ioc.svg` / `ioa.svg`) are UI placeholders only; do not display any organization or protected symbol in production without formal permission.

---

### 4.10 FAQs Page — MANY items

| Field | Type | Required |
|---|---|---|
| Topic | Choice | Yes |
| Question | Text | Yes |
| Answer | Long text | Yes |
| Open by Default | Yes/No | No |

Topic options:

- Admissions
- Training and Gear *(currently `"Training & Gear"` in `client/src/data/faqsAndContactData.js`)*
- Competitions
- Safety and Rules

> **Implementation Observation:** `Open by Default` (`openByDefault`) is actively used by both `FaqsSection.jsx` and `FaqsPage.jsx`. `faqsAndContactData.js` and `faqService.getHomeFaqs()` currently carry a legacy `showOnHomePage` flag; per §4.2, the Home FAQs preview derives directly from main FAQ entries (with card count controlled by Platform Admin settings) without a separate `Show on Home Page` field.

---

### 4.11 Contact Page (`/contact`) & Contact Section (`/#contact`) — ONE item

> Both `/contact` (`ContactPage.jsx`) and `/#contact` (`HomePage.jsx`) render the same shared `ContactSection` component and data (`CONTACT_SECTION_CONFIG`, `INQUIRY_TOPICS`) — zero duplicate configuration. **Contact Details owns the shared association contact details (`Office Address`, `Official Email`, `Official Phone`), which Footer (§4.1) reuses automatically.**

#### District Headquarters & Shared Contact Details — ONE item

| Field | Type | Required |
|---|---|---|
| Office Title | Text | Yes |
| Office Address | Long text | Yes |
| Official Email | Text | Yes |
| Official Phone | Text | Yes |
| Office Hours | Text | Yes |
| Map Pin Label | Text | No |

Notes:
- `Office Address`, `Official Email`, and `Official Phone` are stored **once** under Contact (`contact`) and pulled automatically by the Global Footer (§4.1). *(Implementation discrepancy: `FOOTER_DATA` in `client/src/data/siteConfigData.js` currently holds `OFFICE_ADDRESS_LINES`, `officialEmail`, and `officialPhone`; refactor in `M10` so `contact` is the canonical owner.)*
- Visitor Inquiry Form questions and dropdown topic options (e.g., *Dojo Admission Inquiry*, *General Information*, *Get Your Dojo Featured*) remain **fixed in application code** (`INQUIRY_TOPICS` in `client/src/data/faqsAndContactData.js`) and are not a CMS-managed collection.
- **Implementation Observation:** Until `M10-T5` (`POST /api/contact`) is built, the contact form runs in static demo mode (`contactService.submitInquiry()` returns `{ sent: false }`) and displays `"Demo mode: this message is not sent anywhere yet."`. Current UI input constraints: Name (`maxLength=80`), Visitor Email (`type="email"`, required, `maxLength=120`), Visitor Phone (`type="tel"`, optional, `maxLength=15`), Message (`10–1000` chars).

---

### 4.12 Contact Messages (`messages`) — Visitor-Submitted Collection

| Field | Type | Required | Notes |
|---|---|---|---|
| Visitor Name | Text | Yes | Read-only after submit |
| Visitor Email | Text | Yes | Read-only after submit |
| Visitor Phone | Text | No | Read-only after submit |
| Inquiry Topic | Choice | Yes | Read-only after submit |
| Message Body | Long text | Yes | Read-only after submit |
| Submitted Date and Time | Date / Timestamp | Yes | Auto-recorded by server on submission; read-only |

Notes:

- Visitor-submitted messages have only `view` (`messages.view`) and `delete` (`messages.delete`) permissions — no `create`, `edit`, `hide`, `Status`, or `Admin Notes` fields.
- Server endpoint (`M10-T5`) must re-validate all fields server-side and rate-limit public submissions (`? — Exact rate limit threshold requires confirmation`, e.g., 5 submissions per 15 minutes per IP as an illustrative baseline).

---

### 4.13 Users, Roles & Self-Service Account (`users`, `roles` — Account Type)

- **Users (`users`):** Manages CMS user accounts and assigned role(s). Using the CMS Hide/Show action on a user (`users.hide`) turns that account active/inactive without deleting its record. The **first Platform Admin account** is created directly on the server — there is **no public sign-up page**. No user can change, disable, or delete the Platform Admin account.
- **Roles (`roles`):** Defines CMS roles and maps each role to its allowed `page.action` permissions.
- **My Account (self-service):** Every signed-in CMS user can log in, log out, and change their own password; the Platform Admin can reset other users' passwords.
- **Open Decision (`? — Requires confirmation`):** Exact action sets for `users` (`view`, `create`, `edit`, `hide`, `delete`?) and `roles` (`view`, `create`, `edit`, `delete`?) and the default non-Platform-Admin role permission bundles remain to be confirmed before `M11`.

---

## 5. Auto-Calculated vs. Manually Entered Fields

The admin does not enter derived values manually:

| Metric / Field | Status in Code | Notes & Counting Assumption |
|---|---|---|
| Total Coaches (`Certified Coaches`) | **Provisional / `? — Requires confirmation`** (`siteConfigService.js`) | Currently counts `MEMBERS` records with frontend flag `isCertifiedCoach: true` (not in original Day 4 PRD); confirm flag vs deriving from `Role Category` |
| Total Dojos (`Affiliated Dojos`) | **Implemented** (`siteConfigService.js`) | Count of `DOJOS` records (`DOJOS.length`) |
| Total Medals (`State & Natl. Medals`) | **Partial / `? — Requires confirmation`** (`siteConfigService.js`) | Counts all `ACHIEVEMENTS` records (`ACHIEVEMENTS.length`: 1 International, 3 National, 2 State = 6) while `HeroSection.jsx` label says `"State & Natl. Medals"` |
| Photos per Album | **Implemented** (`galleryService.js`) | Count of album photo items (`mediaType === 'photo'`) |
| Videos per Album | **Implemented** (`galleryService.js`) | Count of album video items (`mediaType === 'video'`) |
| Medal Counts — International, National, State | **Planned / `? — Requires confirmation`** (currently static `4`, `29`, `118` in `achievementsData.js`) | Should derive from `ACHIEVEMENTS`; confirm record count vs individual medal count and tier inclusion |
| Video Duration | **Manual / `? — Requires confirmation`** (currently manual string in `galleryData.js`) | Depends on confirmed video storage/YouTube metadata approach |
| Active Athletes Count | **Manual / `? — Requires confirmation`** (currently manual ONE-item in `heroData.js`) | Confirm if kept manual (`athletes.view`, `athletes.edit`) or derived from a future athlete collection |

---

## 6. Permissions & Access Control Rules

### Governing CMS Rules

1. Every feature is controlled by a permission (`page.action`, lowercase, one consistent word per page/collection).
2. **ONE items** have `view` and `edit`.
3. **MANY collections** have all five actions: `view`, `create`, `edit`, `hide`, `delete`.
4. **Visitor-submitted message collections** (`messages`) have only `view` and `delete`.
5. **Navbar** has `view` and `edit` (menu labels only; routes fixed in code).
6. **Settings** (Association Logo, Sponsors Strip Visibility, Theme, Colours, Fonts, Layout, Home card-count settings) are **Platform Admin-only**.
7. **Account management (`users`, `roles`)** uses the `Account` type; `users` supports turning accounts on/off without deleting, and every signed-in user has self-service `My account` (Platform Admin resets other users' passwords).
8. **Platform Admin** has every permission; no other user can change, disable, or delete the Platform Admin account.
9. **Role-based assignment:** Association Admins (and any sub-roles) do **not** automatically receive every permission. Assigned **roles** determine which permissions a user receives.
10. **Home Page previews** use the permissions of their main content pages — they do not get separate CMS screens or permissions.
11. **Server enforcement:** Hiding buttons in the UI is not security; every protected backend route must enforce the caller's permissions server-side.

### Complete Permission Catalog

| Section / Collection | Type | Permission Codes | Access Scope & Role Notes |
|---|---|---|---|
| Platform Settings (Logo, Sponsors Strip Visibility, Theme, Colours, Fonts, Layout, Home Card Counts) | Settings | Platform Admin-only (`settings` — system settings) | **Platform Admin only** — never granted to Association Admin roles |
| Branding (Association Identity: Short Name, Subtitle, Full Name) | ONE item | `branding.view`, `branding.edit` | Role-assigned (excludes Association Logo) |
| Navbar (Menu Labels) | ONE item | `navbar.view`, `navbar.edit` | Role-assigned — edits visible menu labels only (routes fixed in code) |
| Footer (Short Intro & Copyright Line) | ONE item | `footer.view`, `footer.edit` | Role-assigned (reuses shared contact details from `contact`) |
| Home Hero | ONE item | `hero.view`, `hero.edit` | Role-assigned |
| Active Athletes Counter | ONE item (`?`) | `athletes.view`, `athletes.edit` *(? — only if kept manual)* | Role-assigned |
| About Wushu and About Association | ONE item | `about.view`, `about.edit` | Role-assigned |
| Contact Details & Office Hours | ONE item | `contact.view`, `contact.edit` | Role-assigned — owns `Office Address`, `Official Email`, `Official Phone`, `Office Title`, `Office Hours`, `Map Pin Label` |
| Testimonials | MANY items | `testimonials.view`, `testimonials.create`, `testimonials.edit`, `testimonials.hide`, `testimonials.delete` | Role-assigned (no approval workflow) |
| News and Live Updates | MANY items | `news.view`, `news.create`, `news.edit`, `news.hide`, `news.delete` | Role-assigned |
| Events | MANY items | `events.view`, `events.create`, `events.edit`, `events.hide`, `events.delete` | Role-assigned (calendar entries derive from Events) |
| Dojos | MANY items | `dojos.view`, `dojos.create`, `dojos.edit`, `dojos.hide`, `dojos.delete` | Role-assigned |
| Gallery (Albums) | MANY items | `gallery.view`, `gallery.create`, `gallery.edit`, `gallery.hide`, `gallery.delete` | Role-assigned |
| Photos | MANY items | `photos.view`, `photos.create`, `photos.edit`, `photos.hide`, `photos.delete` | Role-assigned |
| Videos | MANY items | `videos.view`, `videos.create`, `videos.edit`, `videos.hide`, `videos.delete` | Role-assigned |
| Achievements | MANY items | `achievements.view`, `achievements.create`, `achievements.edit`, `achievements.hide`, `achievements.delete` | Role-assigned |
| Members | MANY items | `members.view`, `members.create`, `members.edit`, `members.hide`, `members.delete` | Role-assigned |
| Sponsors / Supported By | MANY items | `sponsors.view`, `sponsors.create`, `sponsors.edit`, `sponsors.hide`, `sponsors.delete` | Role-assigned (individual Hide/Show only; global strip toggle is Platform Admin-only) |
| FAQs | MANY items | `faqs.view`, `faqs.create`, `faqs.edit`, `faqs.hide`, `faqs.delete` | Role-assigned |
| Contact Messages | Visitor Messages | `messages.view`, `messages.delete` | Role-assigned (read-only visitor messages; no `create`/`edit`/`hide`) |
| Users | Account | `users.view`, `users.create`, `users.edit`, `users.hide`, `users.delete` *(? — exact actions TBD)* | `users.hide` turns accounts active/inactive without deletion; Platform Admin account protected |
| Roles | Account | `roles.view`, `roles.create`, `roles.edit`, `roles.delete` *(? — exact actions TBD)* | Manages roles and permission assignments |

### Permission Action Meaning

- `view` = can see the section or records
- `create` = can add a new entry
- `edit` = can edit an existing entry
- `hide` = can hide or show an entry on the website (Hide/Show action; for `users`, turns a user account active/inactive)
- `delete` = can delete an entry

---

## 7. Operational Rules Summary

1. Store each fact once (`contact` owns shared `Office Address`, `Official Email`, and `Official Phone`, reused by Footer; `NAV_LINKS` shared across Navbar & Footer; Live Updates derive from News records; Events calendar entries derive from Events).
2. Home Page previews update automatically from their main collections using the main collection's permissions.
3. Required fields must be filled before saving.
4. Dropdown options for collection choice fields are managed centrally through Dropdown Editors (Inquiry Form topics remain fixed in code).
5. Always verify permissions on the server for every protected API request; never rely solely on hiding UI controls.

---

## 8. Unresolved Decisions (`? — Requires confirmation`)

These items must be confirmed before backend/CMS (`M10`–`M11`) implementation:

1. **Active Athletes Counter (`? — Requires confirmation`):** Whether `Active Athletes Count` (§4.2) remains manually entered (`athletes.view`, `athletes.edit`) or should be auto-calculated from an athlete roster collection.
2. **Certified Coach Counting Method (`? — Requires confirmation`):** Whether the Hero `Certified Coaches` counter keeps the frontend-added `isCertifiedCoach` boolean flag or derives directly from `Members` `Role Category` (`Head Coaches`).
3. **Medal Counting Model & Hero Counter Scope (`? — Requires confirmation`):** Whether Hero `Total Medals` / `"State & Natl. Medals"` and Achievements tier totals count `ACHIEVEMENTS` records `1:1` vs individual/team medal counts, and whether the Hero counter includes all three tiers (`International` + `National` + `State`) or only `State` + `National` (currently `siteConfigService.js` counts all tiers via `ACHIEVEMENTS.length` while displaying `"State & Natl. Medals"`).
4. **Event & Dojo Time Storage Format (`? — Requires confirmation`):** Whether `Start Time` and `End Time` (§4.4 Events, §4.5 Dojos) should be stored in MongoDB as validated 24-hour `HH:MM` `Text` strings (as in current static `data/` files) or as a dedicated Time / ISO Date type.
5. **Video Storage Approach (`? — Requires confirmation`):** Whether Videos (§4.6) remain external YouTube links (`youtube-nocookie.com` embeds with manual or YouTube-fetched duration) or use direct uploaded/hosted video storage, and whether `Video Link` stays required.
6. **Exact Contact Form Rate Limit (`? — Requires confirmation`):** Exact public submission rate-limit threshold for `POST /api/contact` (`5 submissions per 15 minutes per IP` is only an illustrative example until confirmed).
7. **Dojo Map Pin Positioning (`? — Requires confirmation`):** Whether `mapPinPos` (`{ left, top }`) and `pinLabel` in `dojosData.js` / `DojosSection.jsx` remain code-configured per Town/Area or become admin-editable fields.
8. **News Placement vs. Automatic Home Preview (`? — Requires confirmation`):** Whether `Where to Show` (`Live Update + News Page` / `Live Update Only` / `News Page Only`) remains on News entries or Home previews strictly show the latest visible items via `news.hide`.
9. **Gallery Video Home Selection (`? — Requires confirmation`):** Whether Home Video Highlights strictly auto-pull the latest visible Videos or need an explicit curated selection rule.
10. **Pulled-Section Wrapper Headings (`? — Requires confirmation`):** Whether static headings/subtitles on Home pulled sections (`"Supported By:"`, `LEADERSHIP_SECTION_CONFIG`, and section headings) stay fixed in code or become CMS-editable.
11. **Exact `users` and `roles` Action Sets (`? — Requires confirmation`):** Which exact actions (`view`, `create`, `edit`, `hide`, `delete`) apply to `users` and `roles`, and why.
12. **Default Role Permission Bundles (`? — Requires confirmation`):** Which specific permissions from §6 are granted to non-Platform-Admin roles (e.g., default Association Admin vs Editor/Moderator roles, if multiple roles exist).
