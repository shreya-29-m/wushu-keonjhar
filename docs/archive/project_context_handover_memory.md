> Old Stitch prototype notes. Not the current React app.

# PROJECT_CONTEXT.md — Keonjhar District Wushu Association (KDWA) Technical Reference Manual

> **Last Synchronized:** 2026-12-12T23:32:53-08:00  
> **Project Root:** `/workspace`  
> **Canvas Document Node:** `node_3588567576956088033`  
> **Status Legend:** `[VERIFIED]` = directly inspected in source code / CLI output · `[IMPLEMENTED - UNVERIFIED]` = authored in inline JS/HTML but not runtime click-tested · `[PLANNED]` = future MERN/CMS specification from `uploads/project_context-2719fc.md` (not present in current static workspace).

---

## Executive Summary

- **Platform Identity:** Static, multi-page HTML5 + Tailwind CSS (CDN) + Vanilla JavaScript web platform for the **Keonjhar District Wushu Association (KDWA)**, Keonjhar, Odisha, India (affiliated with the Odisha State Wushu Association).
- **Active Deliverables on Stitch Canvas:**
  - **8 Active Linked HTML Screens:** `Home.html`, `Achievements.html`, `Events.html`, `News.html`, `Dojos.html`, `Faqs.html`, `Gallery.html`, `Members.html`.
  - **1 Legacy Exploration Screen (Not on Canvas):** `screens/home-redesign/HomeRedesign.html`.
  - **1 Design System Specification:** `DESIGN.md` (`node_115148653367897080`) + `tailwind.config.js`.
  - **4 Component Sticker Sheets:** `components/badge.html`, `components/button.html`, `components/card.html`, `components/typography.html`.
  - **24 Local Raster Assets:** 12 scene pairs (`.webp` + `.jpg`) under `images/`.
  - **3 Uploaded Reference Files:** `uploads/image-c0309d.png` (partner logos banner), `uploads/image-9874f4.png` (locked navbar layout reference), `uploads/project_context-2719fc.md` (Locked Day 4 MERN/CMS rules).
- **Architecture Reality:** 100% static client-side HTML files with inline `<style>` and `<script>` IIFE blocks. There is **no backend server, no database, no REST API, and no authentication/role system** in the current workspace `[VERIFIED]`.

---

## 1. Architecture, Folder Structure & Canvas Node Registry

### 1.1 Workspace Directory Tree `[VERIFIED]`

```text
/workspace
├── CREATIVITY.md
├── DESIGN.md                               # Design system specification (on canvas)
├── PROJECT_CONTEXT.md                      # Exhaustive technical reference manual (this file)
├── tailwind.config.js                      # Shared Tailwind CSS theme tokens
├── components/                             # Canonical design system sticker sheets
│   ├── badge.html                          # badge-status, badge-numeric, badge-dot
│   ├── button.html                         # button-primary, button-secondary, button-primary-disabled, button-icon, button-with-icon
│   ├── card.html                           # card-elevated, card-action, card-interactive
│   └── typography.html                     # typography-display, typography-body, typography-label
├── images/                                 # 24 raster assets (.webp + .jpg pairs for 12 scenes)
│   ├── dojo_barbil.{jpg,webp}
│   ├── dojo_kalinga.{jpg,webp}
│   ├── event_championship.{jpg,webp}
│   ├── event_sanda_trials.{jpg,webp}
│   ├── gallery_team.{jpg,webp}
│   ├── gallery_weapons.{jpg,webp}
│   ├── hero_wushu_action.{jpg,webp}
│   ├── medalist_international.{jpg,webp}
│   ├── medalist_national.{jpg,webp}
│   ├── medalist_state.{jpg,webp}
│   ├── news_camp.{jpg,webp}
│   └── section_bg_forest.{jpg,webp}
├── screens/                                # Self-contained application screens
│   ├── achievements/Achievements.html      # 531 lines
│   ├── dojos/Dojos.html                    # 491 lines
│   ├── events/Events.html                  # 478 lines
│   ├── faqs/Faqs.html                      # 495 lines
│   ├── gallery/Gallery.html                # 845 lines
│   ├── home/Home.html                      # 1886 lines
│   ├── home-redesign/HomeRedesign.html     # 1803 lines (legacy variant, not on canvas)
│   ├── members/Members.html                # 550 lines
│   └── news/News.html                      # 532 lines
└── uploads/
    ├── image-9874f4.png                    # Locked primary navigation layout reference
    ├── image-c0309d.png                    # Reference banner for official partner/governing body logos
    └── project_context-2719fc.md           # Locked Day 4 rules & future MERN specification
```

### 1.2 Active Stitch Canvas Nodes (`stitch-design list`) `[VERIFIED]`

| Node ID | Type | Source URI | Title | Canvas Dimensions |
| :--- | :--- | :--- | :--- | :--- |
| `node_115148653367897080` | `design_system` | `DESIGN.md` | Keonjhar Wushu - Design System | `960 × 1440` |
| `node_1624035049946901275` | `screen` | `screens/home/Home.html` | Keonjhar District Wushu Association — Home | `1280 × 8842` |
| `node_13421647895831531417` | `screen` | `screens/achievements/Achievements.html` | Keonjhar District Wushu Association — Achievements | `1280 × 1812` |
| `node_9838153030335196829` | `screen` | `screens/events/Events.html` | Keonjhar District Wushu Association — Events | `1280 × 1262` |
| `node_5580242594490540065` | `screen` | `screens/news/News.html` | Keonjhar District Wushu Association — News | `1280 × 1762` |
| `node_18197464356522316956` | `screen` | `screens/dojos/Dojos.html` | Keonjhar District Wushu Association — Dojos & Training | `1280 × 1129` |
| `node_15191601299020415691` | `screen` | `screens/faqs/Faqs.html` | Keonjhar District Wushu Association — FAQs | `1280 × 1673` |
| `node_15287929542671034196` | `screen` | `screens/gallery/Gallery.html` | Keonjhar District Wushu Association — Gallery | `1280 × 1702` |
| `node_4730042672085148324` | `screen` | `screens/members/Members.html` | Keonjhar District Wushu Association — Members | `1280 × 2264` |
| `node_382725ad-3864-4929-9ad6-a311c567a96a` | `image` | `uploads/image-c0309d.png` | Uploaded Partner Logos Banner | `512 × 69` |
| `node_108dd7c5-666b-46e0-8dd7-c406c1f4ce61` | `image` | `uploads/image-9874f4.png` | Locked Navbar Layout Reference | `512 × 52` |
| `node_d898b356-1f28-4f5f-926f-62da6466d5b0` | `document` | `uploads/project_context-2719fc.md` | PROJECT_CONTEXT.md | — |
| `node_3588567576956088033` | `document` | `PROJECT_CONTEXT.md` | Project Context & Handover Memory | `800 × 1000` |

---

## 2. Design System & Visual Consistency

### 2.1 Color Palette (`tailwind.config.js` & `DESIGN.md`) `[VERIFIED]`

#### Shared Brand & Medal Accents
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `pine-overlay` | `#043929` | Hero/footer/modal dark forest overlay & scrim base |
| `medal-gold` | `#D97706` | Defined in config (rarely referenced directly in markup; `light-secondary` / `dark-secondary` used instead) |
| `medal-bronze` | `#B45309` | Defined in config |

#### Light Mode Tokens (`light-*`)
| Token | Hex | Role |
| :--- | :--- | :--- |
| `light-primary` | `#005D42` | Primary CTAs, active nav links, primary accents |
| `light-on-primary` | `#FFFFFF` | Text/icons on primary fill & dark forest footers |
| `light-primary-container` | `#065F46` | Hero/footer gradient mid-stop |
| `light-on-primary-container` | `#9FFDD3` | High-contrast mint text on container |
| `light-secondary` | `#9B4500` | Category labels, dates, secondary filter pills |
| `light-on-secondary` | `#FFFFFF` | Text on secondary fills |
| `light-secondary-container` | `#FD8A42` | Secondary container accent |
| `light-on-secondary-container` | `#682C00` | Text on secondary container |
| `light-tertiary` / `container` | `#863933` / `#A45049` | Tertiary accents |
| `light-error` / `container` | `#BA1A1A` / `#FFDAD6` | Error states |
| `light-background` / `surface` | `#F6FBF5` | Base page background |
| `light-surface-dim` | `#D7DBD6` | Dimmed surface |
| `light-surface-container-lowest` | `#FFFFFF` | Elevated cards, navbar, modals, white emblem pills |
| `light-surface-container-low` | `#F0F5F0` | Sub-cards, breadcrumb bar, accordion items |
| `light-surface-container` | `#EBEFEA` | Image frame fallback, carousel button surface |
| `light-surface-container-high` | `#E5E9E4` | Hover surfaces |
| `light-surface-container-highest` | `#DFE4DF` | Highest tonal container |
| `light-surface-variant` | `#D9E5DD` | Active nav pill tint, badge backgrounds |
| `light-on-surface` / `on-background` | `#181D1A` | Primary body/heading text |
| `light-on-surface-variant` | `#3E4943` | Muted descriptions, inactive nav links |
| `light-outline` / `outline-variant` | `#6E7A73` / `#BDC9C1` | 1px card/input/button hairline borders |
| `light-inverse-surface` / `on` | `#2C322E` / `#EDF2ED` | `#share-toast` snackbar |
| `light-inverse-primary` | `#9FFDD3` | Announcement badge, hero stat numbers, tree stems |

#### Dark Mode Tokens (`dark-*`)
| Token | Hex | Role |
| :--- | :--- | :--- |
| `dark-primary` | `#7BD8B1` | Primary accents & active filter fills |
| `dark-on-primary` | `#003827` | Text on dark primary fills |
| `dark-primary-container` | `#047857` | Container & 3D primary shadow base |
| `dark-on-primary-container` | `#9FFDD3` | Text on container |
| `dark-secondary` | `#FFB68E` | Warm amber-peach category/date/age accents |
| `dark-on-secondary` | `#532200` | Text on dark secondary fills |
| `dark-background` / `surface` | `#101412` | Base obsidian-emerald background |
| `dark-surface-container-lowest` | `#0A0F0D` | Navbar, breadcrumb strip, footer edges |
| `dark-surface-container-low` | `#181D1A` | Cards, modals, filter bars |
| `dark-surface-container` | `#1C211E` | Nested info panels, map backgrounds |
| `dark-surface-container-high` | `#262B28` | Hover states, map pin pills |
| `dark-surface-container-highest` | `#313633` | Hover 3D shadow |
| `dark-on-surface` / `on-background` | `#DFE4DF` | Primary light text |
| `dark-on-surface-variant` | `#BDC9C1` | Secondary muted text |
| `dark-outline` / `outline-variant` | `#88938C` / `#3E4943` | 1px hairline borders |
| `dark-inverse-surface` / `on` | `#DFE4DF` / `#2C322E` | `#share-toast` snackbar |
| `dark-inverse-primary` | `#006C4E` | Gradient end-stop |

#### Custom Inline Section Atmospheric Backgrounds (`<style>`)
- `.bg-wushu-about` (`Home.html`): `#F6FBF5` with emerald & amber radial glows (`#101412` in dark).
- `.bg-wushu-dojos` (`Home.html`, `Dojos.html`): `linear-gradient(180deg, #F1F7F1 0%, #E7F0E9 100%)` with top radial glow (`#141A17 -> #19201C` in dark).
- `.bg-wushu-achievements` (`Home.html`, `Achievements.html`): `#F4F9F3` with amber & emerald radial glows (`#121714` in dark).
- `.bg-wushu-faqs` (`Home.html`, `Faqs.html`): `#EFF6EF` with radial + 135deg linear gradient (`#121714 -> #181F1B` in dark).
- `.bg-wushu-events` (`Events.html`): `#F6FBF5` with emerald & amber radial glows (`#101412` in dark).
- `.bg-wushu-news` (`News.html`): `#F6FBF5` with emerald & amber radial glows (`#101412` in dark).
- `.bg-wushu-gallery` (`Gallery.html`): `#F4F9F3` with emerald & amber radial glows (`#121714` in dark).
- `.bg-wushu-members` (`Members.html`): `#F5FAF4` with emerald & amber radial glows (`#121714` in dark).

### 2.2 Typography Hierarchy (`tailwind.config.js`) `[VERIFIED]`

- **Font Families:**
  - `font-display` / `font-headline`: `"Cormorant Garamond", sans-serif` (Google Fonts weights `600;700`)
  - `font-title` / `font-body` / `font-label`: `"Lato", sans-serif` (Google Fonts weights `400;700`)
  - `font-mono` (used on Gallery video duration badges): `"Source Code Pro"` (Google Fonts weight `600`)
- **Scale:**
  - `display-lg`: `56px` / `62px` / `-0.5px` / `700` (`display-lg-mobile`: `32px` / `38px`)
  - `display-md`: `44px` / `50px` / `-0.25px` / `700` (`display-md-mobile`: `28px` / `34px`)
  - `headline-lg`: `36px` / `42px` / `-0.2px` / `700` (`headline-lg-mobile`: `26px` / `32px`)
  - `headline-md`: `26px` / `32px` / `0px` / `600`
  - `title-lg`: `20px` / `28px` / `0px` / `700`
  - `title-md`: `16px` / `24px` / `0.1px` / `700`
  - `body-lg`: `18px` / `28px` / `0px` / `400`
  - `body-md`: `15px` / `22px` / `0.1px` / `400`
  - `body-sm`: `13px` / `18px` / `0.2px` / `400`
  - `label-lg`: `14px` / `20px` / `0.3px` / `700`
  - `label-md`: `12px` / `16px` / `0.4px` / `700`
  - `label-sm`: `11px` / `16px` / `0.5px` / `600`
- **Important Constraint:** `text-title-sm` is **not defined** in `tailwind.config.js`; always use `text-title-md` or `text-label-*`.

### 2.3 3D Tactile Button System & Shape/Motion Tokens `[VERIFIED]`

- **Border Radii:** `sm` = `2px`, `DEFAULT` (`rounded`) = `4px`, `md` = `6px`, `lg` = `8px`, `full` = `9999px`.
- **Spacing Scale:** `gutter-xs` (`4px`), `gutter-sm` (`8px`), `gutter-md` (`16px`), `gutter-lg` (`24px`), `gutter-xl` (`32px`), `section` (`64px`), `page-margin` (`32px`).
- **Motion:** `duration-state-change` (`150ms`, `ease-out`), `duration-surface-enter` (`250ms`), `duration-surface-exit` (`150ms`).
- **3D Button Classes (defined in inline `<style>` of all 8 active screens):**
  - `.btn-3d-primary`: 4px solid bottom lip (`#003827` on `Home.html`; `#003D2B` on the 7 subpages; `#047857` in dark mode). Hover lifts `-2px` (`6px` lip); active presses `+3px` (`1px` lip).
  - `.btn-3d-surface`: 3px solid bottom lip (`#BDC9C1` light, `#262B28` dark). Hover lifts `-2px` (`5px` lip); active presses `+2px` (`1px` lip).
  - `.btn-3d-pill`: 2px solid bottom lip (`#BDC9C1` light, `#262B28` dark). Hover lifts `-1px` (`3px` lip); active presses `+1px` (`1px` lip).
  - `.btn-3d-light` (`Home.html` Hero primary CTA only): 4px mint lip (`#9FFDD3`).
  - `.btn-3d-dark` (`Home.html` Hero & Leadership CTAs only): 4px deep-pine lip (`#022118`).

### 2.4 Cross-Screen Inconsistencies & Source-Code Bugs `[VERIFIED]`

1. **Escaped Quotes in Footer `News` Link:** `Home.html` (line 1423: `href='\"../news/News.html\"'`) and `Achievements.html` (342), `Dojos.html` (302), `Events.html` (293), `Faqs.html` (344), `Gallery.html` (432), `Members.html` (412) (`href=\"../news/News.html\"`) contain literal escaped quotes in the `href` attribute. Only `News.html` (line 352: `href="News.html"`) is clean. Clicking those footer `News` links in a browser will attempt to navigate to a malformed relative path.
2. **Inverted 3D Filter Classes in JS (`Faqs.html`, `Members.html`, `News.html`):**
   - `Faqs.html` (lines 485–487): On `.faq-topic-btn` click, JS sets `btn-3d-primary` on **inactive** buttons and removes all `btn-3d-*` classes from the **active** button.
   - `Members.html` (lines 49–51): On `.member-filter-btn` click, JS sets `btn-3d-primary` on **inactive** buttons and removes `btn-3d-*` from the **active** button.
   - `News.html` (lines 466–467): `newsInactiveClass` includes `btn-3d-primary`, while `newsActiveClass` has no `btn-3d-*` class.
3. **Missing 3D Class on `Faqs.html` Bottom CTA:** Line 321 (`Still have questions? Contact Us`) has `bg-light-primary` without `btn-3d-primary`.
4. **Navbar Link Targets (`Home.html` vs Subpages):** On `Home.html`, navbar `Events` (`#events`), `Dojos` (`#dojos`), and `More -> Achievements/FAQs` (`#achievements`, `#faqs`) scroll to on-page sections rather than navigating to the dedicated subpages; on all 7 subpages, they link to the separate `.html` pages.
5. **Video Modal Architecture Divergence:** `Home.html` uses `#video-modal` (single-video poster preview); `Gallery.html` uses `#album-modal` (multi-item photo+video album viewer).
6. **Cross-Screen Token Drift (`design-checker`):** `card-action` uses `bg-light-surface-container-low/50` on `Home.html` vs `bg-light-surface-container-lowest` on `Dojos.html`.
7. **Orphan Comment in `Dojos.html`:** Line 283 has `<!-- Symmetrical 2-Column Disciplines Strip -->` with no markup below it.
8. **Legacy `HomeRedesign.html`:** Not on Stitch canvas, lacks 3D button CSS, and still links `News` to `#news`.

---

## 3. User Roles & Permissions

### 3.1 Current Static Implementation `[VERIFIED]`
- **Roles Implemented:** **None (Public Visitor Only).**
- **Authentication / Authorization:** None. There is no login form, no JWT/session cookie, no `AuthContext`, and no protected routes.
- **Access & Visibility:** Every visitor sees the exact same 8 HTML pages, all sections, all modals, and all filter controls.
- **State Persistence:** Only `localStorage.getItem('kdwa-theme')` (`'dark'` | `'light'`) is persisted per browser.

### 3.2 Planned MERN Admin CMS Roles (`uploads/project_context-2719fc.md`) `[PLANNED]`
- **`Public Visitor` (`[PLANNED]`):** Read-only access to `GET /api/news`, `/api/events`, `/api/dojos`, `/api/achievements`, `/api/gallery`, `/api/members`, `/api/sponsors`, `/api/faqs`, and `POST /api/contact`.
- **`Admin` (`[PLANNED]`):** Authenticated via `POST /api/auth/login` + `GET /api/auth/me` (JWT + `bcryptjs`), able to perform CRUD (`POST`, `PUT`, `DELETE`) across all collections, toggle Sponsors visibility, approve Testimonials, and configure `Default Website Theme` and `Active Athletes Count`.

---

## 4. Shared Chrome & Global UI Component Inventory

These components appear identically (except for active link highlighting and `Home.html` anchor targets) across all 8 active screens:

### 4.1 Sticky Top Navbar (`<header class="sticky top-0 z-40 ...">`) `[VERIFIED]`
- **Locked Navigation Layout Rule (`uploads/image-9874f4.png` / `node_108dd7c5-666b-46e0-8dd7-c406c1f4ce61`):** All screens must keep the navigation options in this exact single-row layout and order—no extra top-level links, no reordering, and no removal of the `More` dropdown.
- **Styling:** `bg-gradient-to-r from-light-surface-container-lowest/95 via-light-surface-container-low/95 to-light-surface-container-lowest/95 dark:from-dark-surface-container-lowest/95 dark:via-dark-surface-container-low/95 dark:to-dark-surface-container-lowest/95 border-b border-light-outline-variant dark:border-dark-outline-variant`. Max-width `max-w-7xl mx-auto px-gutter-md md:px-page-margin`.
- **Brand Logo (`<a>`):** Links to `#home` on `Home.html` or `../home/Home.html` on subpages. Contains a `40×40px` (`w-10 h-10 rounded`) emerald gradient badge with inline SVG circle + martial A-frame emblem (`stroke="currentColor"`), paired with `Keonjhar Wushu` (`title-md`) and `District Association` (`label-sm`).
- **Desktop Primary Nav (`<nav aria-label="Primary" class="hidden xl:flex ...">`):** Visible at `>=1280px` (`xl`). Contains exactly 7 top-level links (`Home`, `About`, `News`, `Events`, `Gallery`, `Dojos`, `Members`) + `#nav-more-wrap` dropdown (`More`). Active page gets `text-light-primary dark:text-dark-primary bg-light-surface-variant/60 dark:bg-dark-surface-variant/60`.
- **`#nav-more-wrap` Dropdown:**
  - Trigger `#nav-more-btn` (`btn-3d-pill`, `aria-expanded="false"`, `aria-haspopup="true"`, label `More` + `expand_more` icon). On `Achievements.html` and `Faqs.html`, `#nav-more-btn` has active primary highlight.
  - Menu `#nav-more-menu` (`role="menu"`, `w-48`, `shadow-lg`, `z-50`, initially `hidden`): contains 3 `role="menuitem"` links: `Achievements`, `FAQs`, `Contact`. Closes on link click, outside click, or `Escape` key.
- **Utility Action Buttons (Right Cluster):**
  1. `#theme-toggle` (`button-icon`, `w-10 h-10 rounded-full btn-3d-surface`): Shows `#theme-icon` (`dark_mode` in light mode, `light_mode` in dark mode). Toggles `dark` class on `<html>` and saves `'dark'`/`'light'` to `localStorage.kdwa-theme` inside `try/catch`.
  2. `#share-button` (`button-with-icon`, `btn-3d-surface`, `share` icon + `Share`): Calls `navigator.share({ title, url })` if supported; otherwise reveals `#share-toast` (`Page link ready to share`) for `2400ms`.
  3. `#mobile-menu-toggle` (`xl:hidden w-10 h-10 rounded-full btn-3d-surface`, `menu` icon): Toggles `hidden` on `#mobile-nav`.
- **Mobile Nav Drawer (`#mobile-nav`, `xl:hidden`):** 3-column grid of the 7 primary links + a `<details>` accordion labeled `More (Achievements · FAQs · Contact)` with a 3-column grid inside.

### 4.2 Subpage Context Label Strip (All 7 Subpages) `[VERIFIED]`
- **Placement:** First child inside `<main>` on `Achievements`, `Dojos`, `Events`, `Faqs`, `Gallery`, `Members`, `News`.
- **Styling:** `bg-light-surface-container-low/90 dark:bg-dark-surface-container-lowest/90 border-b border-light-outline-variant/60`.
- **Structure:** Left side displays `Home` link (`../home/Home.html`) `/` pill badge (`bg-light-primary/10 dark:bg-dark-primary/15`) with Material icon + page name; right side (`hidden sm:inline`) displays a concise subtitle (e.g., `District, State & National Medalists`).

### 4.3 Balanced 3-Column Emerald Footer (`<footer>`) `[VERIFIED]`
- **Styling:** `bg-gradient-to-r from-pine-overlay via-light-primary-container to-pine-overlay dark:from-dark-surface-container-lowest dark:via-pine-overlay dark:to-dark-surface-container-lowest text-light-on-primary py-section`.
- **Columns (`grid-cols-1 md:grid-cols-3 gap-gutter-xl text-center`):**
  1. **Brand:** `Keonjhar District Wushu Association` (`headline-md`) + mission tagline.
  2. **Quick Links:** 2-column grid of 6 links (`About`, `News`, `Events`, `Gallery`, `Achievements`, `Dojos`). *Note escaped-quote `News` bug on 7 of 8 screens.*
  3. **Contact Office:** `Keonjhar Indoor Stadium, Mining Road, Keonjhar, Odisha 758001` and `contact@keonjharwushu.org · +91 6766 254 810`.
- **Bottom Copyright Bar:** `© 2026 Keonjhar District Wushu Association. Affiliated to Odisha State Wushu Association.`

### 4.4 Global Toast (`#share-toast`) `[VERIFIED]`
- Fixed bottom-center pill (`fixed bottom-6 left-1/2 -translate-x-1/2 z-50`), `bg-light-inverse-surface dark:bg-dark-inverse-surface`, `role="status"`, auto-hides after `2400ms` when `navigator.share` is unavailable.

---

## 5. Page-by-Page Documentation & Exhaustive Button/Interaction Matrix

---

### 5.1 `screens/home/Home.html` (`@node_1624035049946901275`)
- **Purpose:** Primary district landing portal combining hero, live stats, beginner-friendly Wushu guide, association PVM accordion, testimonials, news feed, interactive dojo map & preview carousel, event calendar & schedule, video highlight modal, medalists carousel, leadership tree, partner logos carousel, FAQs preview, and contact form.
- **Line Count:** 1,886 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 49–151`):** `Home` highlighted active.
2. **Announcements Running Ticker (`#announcement-ticker`, `lines 153–206`):** Full-width emerald gradient bar. Left static badge `Announcements` (`campaign` icon, links to `#news`). Right track (`#announcement-ticker-track`, `.animate-news-ticker`, 32s linear infinite, pauses on `:hover`/`:focus-within`) with 4 announcement links duplicated once for seamless looping (`04 Dec`, `14–16 Feb`, `22–24 Mar`, `02 Nov`).
3. **Hero Section (`#home`, `lines 211–261`):** Full-bleed `hero_wushu_action.webp` behind a `pine-overlay` gradient scrim. Centered `display-lg` headline (`Discipline, Heritage & Martial Excellence`), `body-lg` subtitle, 2 CTA buttons (`Explore Events`, `Explore Dojos`), and `#hero-stats-strip` (4-column KPI bar: `480+ Active Athletes`, `18 Certified Coaches`, `4 Affiliated Dojos`, `64+ State & Natl. Medals`; auto-hides any `[data-stat-card]` with value `<= 0` via `refreshStatsVisibility()`).
4. **About Section (`#about`, `lines 264–415`, `.bg-wushu-about`):**
   - **Part 1 — About Wushu:** 12-col grid; left `gallery_weapons.webp` figure, right plain-language explanation + 2 discipline cards (`1. Forms & Movement (Taolu)`, `2. Padded Sparring (Sanda)`).
   - **Part 2 — About Keonjhar District Wushu:** 12-col grid; left `Est. 2008 · Keonjhar, Odisha` intro + `#about-pvm-accordion` (3 `<details data-about-accordion>` items: `Purpose` [open by default], `Vision`, `Mission` — auto-closes siblings when one opens); right `dojo_kalinga.webp` figure.
   - **Part 3 — Testimonials Carousel:** Horizontal snap-scrolling track (`data-carousel-track="testimonials"`) with 4 `<blockquote>` cards (`Smita Mahanta`, `Bikramjit Naik`, `Lipsa Dehury`, `Rakesh Swain`) + Prev/Next buttons. Auto-scrolls every `8000ms` (pauses on hover/focus).
5. **Latest News (`#news`, `lines 418–508`):** `section_bg_forest.webp` watermark (`opacity-[0.06]`). Search input (`#news-search`), 5 category filter pills (`#news-category-bar`: `All`, `Facility`, `Training`, `Selection`, `Admissions`), `#news-horizontal-list` (4 horizontal cards), and `#news-empty-card` with `#news-reset-btn`.
6. **Explore Dojos, Map & Gallery (`#dojos` / `#gallery`, `lines 511–654`, `.bg-wushu-dojos`):**
   - 12-col split: Left `#home-dojo-filter` `<select>` + `#map-dojo-info` live detail panel (`#map-dojo-tag`, `#map-dojo-name`, `#map-dojo-meta`); Right schematic Keonjhar District SVG map with 4 clickable pin buttons (`Keonjhar`, `Barbil`, `Joda`, `Anandapur`).
   - Below: Horizontal carousel (`data-carousel-track="dojos"`) with 6 `card-interactive` cards (4 dojos linking to `#contact` + 2 gallery activity cards linking to `../gallery/Gallery.html`) + Prev/Next buttons.
7. **Upcoming Events & Interactive Calendar (`#events`, `lines 657–798`):** `section_bg_forest.webp` (`opacity-30`) + dark pine scrim.
   - Left (`lg:col-span-4`): Interactive monthly calendar (`#cal-prev-month`, `#cal-month-label`, `#cal-next-month`, `#cal-days-grid`, `#cal-event-detail`). Supports 4 months (`February 2026`–`May 2026`) from `calMonths`. Highlighted event days are clickable primary buttons that update `#cal-event-detail`.
   - Right (`lg:col-span-8`): Header with `All Events →` link (`../events/Events.html`) and Prev/Next carousel buttons, plus `data-carousel-track="events"` with 4 `card-action` event cards.
8. **Video Highlights (`#video-highlights`, `lines 801–864`):** 3-column grid of `.video-open-btn` cards (`Changquan Gold Routine`, `65kg Sanda Leitai Finals`, `Winter Conditioning Camp`) opening `#video-modal`.
9. **Championship Medalists (`#achievements`, `lines 867–1007`, `.bg-wushu-achievements`):** Carousel (`data-carousel-track="achievements"`) of 6 `card-elevated` medalist cards + Prev/Next buttons.
10. **Association Leadership Tree (`#members`, `lines 1010–1099`):** 3-tier org chart (`Debashis Mohanty` -> `Susmita Panda` & `Rajeshwar Munda` -> `Ananya Patra` & `Satyajit Nayak`) + `View Full Committee` button (`../members/Members.html`).
11. **Supported By Strip (`#sponsors-section`, `lines 1102–1231`):** Carousel (`data-carousel-track="supported-by"`) of 8 white-pill SVG emblems (`Wushu Assoc. of India`, `Intl. Olympic Committee`, `The World Games`, `Team India · IOA`, `MYAS · Govt. of India`, `SAI · India`, `Odisha State Wushu`, `Keonjhar Olympic`) + Prev/Next buttons.
12. **Frequently Asked Questions (`#faqs`, `lines 1234–1344`, `.bg-wushu-faqs`):** 5 `<details>` FAQ items (first open by default) + `View More FAQs` CTA (`../faqs/Faqs.html`).
13. **Contact Section (`#contact`, `lines 1347–1402`):** *(Streamlined by user's manual edit — top heading and Quick Contact Desks removed)*. 2-column grid over `dojo_kalinga.webp` watermark:
    - Left: **District Headquarters** card (address, hours, Mining Road schematic SVG map).
    - Right: **Send a Message** `<form id="contact-form">` (Full Name `<input>`, Email or Phone `<input>`, `#contact-topic` `<select>` with 6 topics, `#contact-message` `<textarea>`, `Send Message` submit button, `#contact-status` confirmation `<p>`).
14. **Footer (`lines 1407–1449`) & Modals (`#share-toast`, `#video-modal`, `lines 1451–1478`).**

#### Every Interactive Element on `Home.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#theme-toggle`, `#share-button`, `#mobile-menu-toggle`, `#nav-more-btn` | (Shared Chrome) | Navbar | `btn-3d-surface` / `btn-3d-pill` | See Section 4.1 | `localStorage` / `#share-toast` |
| Ticker links (`#announcement-ticker a`) | `Announcements`, 4 ticker headlines | Ticker bar | `bg-light-inverse-primary` pill / white text | Smooth-scrolls to `#news` or `#events`; hover/focus pauses CSS animation | Instant scroll |
| Hero primary CTA (`a[href="#events"]`) | `Explore Events` | `#home` | `btn-3d-light` white button | Smooth-scrolls to `#events` | Instant scroll |
| Hero secondary CTA (`a[href="#dojos"]`) | `Explore Dojos` | `#home` | `btn-3d-dark` pine button | Smooth-scrolls to `#dojos` | Instant scroll |
| `[data-about-accordion] summary` | `Purpose`, `Vision`, `Mission` | `#about` | `<summary>` with `expand_more` | Native `<details>` `toggle` event; JS removes `open` from all sibling `[data-about-accordion]` items | Only 1 item open at a time |
| `[data-carousel-prev/next="testimonials"]` | `aria-label="Previous/Next testimonials"` | `#about` | `btn-3d-surface` `44×44px` | `scrollPrev()` / `scrollNext()` by 1 card width + gap, resets 8s `setInterval` | Wraps at ends |
| `#news-search` | Placeholder `Search news...` | `#news` | Search input | `input` listener -> `filterNews()` filters `.news-horizontal-card` by `activeNewsCat` & substring match | Shows `#news-empty-card` if 0 match |
| `.news-cat-btn` (5 buttons) | `All`, `Facility`, `Training`, `Selection`, `Admissions` | `#news` | `btn-3d-primary` (active) / `btn-3d-pill` (inactive) | Click sets `activeNewsCat`, swaps classes, calls `filterNews()` | Updates visible cards |
| `#news-reset-btn` | `Show All News` | `#news-empty-card` | `btn-3d-primary` | Clears `#news-search`, clicks `[data-news-cat="all"]`, calls `filterNews()` | Restores all 4 cards |
| `#home-dojo-filter` (`<select>`) | `Filter by Dojo Center` | `#dojos` | `<select>` dropdown | `change` listener -> `selectDojo(val)` updates `#map-dojo-tag/name/meta` and filters `.dojo-home-card` | Syncs with map pins |
| `.map-pin-btn` (4 buttons) | `Keonjhar`, `Barbil`, `Joda`, `Anandapur` | `#dojos` SVG map | `btn-3d-primary` (Keonjhar) / `btn-3d-pill` (others) | Click calls `selectDojo(key)` | Updates info panel, dropdown, and carousel cards |
| `.dojo-home-card` (6 `<a>` cards) | Dojo / Activity titles | `#dojos` carousel | `card-interactive` | 4 dojo cards scroll to `#contact`; 2 activity cards navigate to `../gallery/Gallery.html` | Navigation / scroll |
| `[data-carousel-prev/next="dojos"]` | `aria-label="Previous/Next dojos and gallery items"` | `#dojos` | `btn-3d-surface` `44×44px` | `scrollPrev()` / `scrollNext()` + 8s auto-scroll reset | Wraps at ends |
| `#cal-prev-month` / `#cal-next-month` | `aria-label="Previous/Next month"` | `#events` calendar | `btn-3d-pill` `36×36px` | Increments/decrements `calIdx` mod 4 (`calMonths`), calls `renderCalendar()` | Updates month grid & resets `#cal-event-detail` to first event |
| `#cal-days-grid button` | `1`..`31` | `#events` calendar | Primary fill (event days) / plain text (other days) | Event-day buttons have click listener updating `#cal-event-detail`; non-event days have hover style only, no click action | Displays date, title, venue |
| `a[href="../events/Events.html"]` | `All Events →` | `#events` header | Secondary label link | Navigates to `Events.html` | Page load |
| `[data-carousel-prev/next="events"]` | `aria-label="Previous/Next upcoming events"` | `#events` | `btn-3d-pill` `36×36px` | `scrollPrev()` / `scrollNext()` + 8s auto-scroll reset | Wraps at ends |
| Event card CTAs (4 `<a>` links) | `View Schedule`, `Camp Guidelines`, `All Events`, `Event Details` | `#events` cards | `btn-3d-surface` | 3 scroll to `#contact`; `All Events` navigates to `../events/Events.html` | Scroll / navigation |
| `.video-open-btn` (3 cards) | `Changquan Gold Routine`, `65kg Sanda Leitai Finals`, `Winter Conditioning Camp` | `#video-highlights` | Card button with play icon | Reads `data-video-img/title/meta/desc`, populates `#video-modal`, removes `hidden` | Static poster modal (no real `.mp4` stream) |
| `#video-modal-close` & backdrop | `Close Player` | `#video-modal` | `btn-3d-primary` | Adds `hidden` to `#video-modal` (also closes on backdrop click) | Closes modal |
| `[data-carousel-prev/next="achievements"]` | `aria-label="Previous/Next championship medalists"` | `#achievements` | `btn-3d-surface` `44×44px` | `scrollPrev()` / `scrollNext()` + 8s auto-scroll reset | Wraps at ends |
| `a[href="../members/Members.html"]` | `View Full Committee` | `#members` | `btn-3d-dark` | Navigates to `Members.html` | Page load |
| `[data-carousel-prev/next="supported-by"]` | `aria-label="Previous/Next supporting organizations"` | `#sponsors-section` | `btn-3d-surface` `36×36px` | `scrollPrev()` / `scrollNext()` + 8s auto-scroll reset | Wraps at ends |
| `#faqs details summary` (5 items) | 5 FAQ questions | `#faqs` | `<summary>` with `expand_more` | Native `<details>` toggle (does NOT auto-close siblings) | Expands/collapses answer |
| `a[href="../faqs/Faqs.html"]` | `View More FAQs` | `#faqs` | `btn-3d-primary` | Navigates to `Faqs.html` | Page load |
| `#contact-form` + `button[type="submit"]` | `Send Message` | `#contact` | `btn-3d-primary` | Native HTML5 `required` validation on Name, Email/Phone, `#contact-topic`, `#contact-message`. On `submit`, `e.preventDefault()`, sets `#contact-status` text with selected topic, reveals `#contact-status`, calls `contactForm.reset()` | `[IMPLEMENTED - UNVERIFIED]`; mock UI only, no backend email/DB submission |

---

### 5.2 `screens/achievements/Achievements.html` (`@node_13421647895831531417`)
- **Purpose:** Dedicated championship medalists directory filterable by Championship Tier and Age Category Division, plus district milestone summary counters.
- **Line Count:** 531 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 37–138`):** `More` button and `Achievements` menu item highlighted active.
2. **Subpage Context Label (`lines 142–155`):** `Home / Achievements` (`emoji_events` icon) · `District, State & National Medalists`.
3. **Compact Filter Bar (`lines 158–174`):** Left: 4 `.tier-filter` buttons (`All Tiers`, `International`, `National`, `State`). Right: 4 `.age-filter` buttons (`All Ages`, `Sub-Junior`, `Junior`, `Senior`).
4. **Symmetrical Medalists Showcase (`lines 177–304`, `.bg-wushu-achievements`):** `#medalist-grid` (3-col desktop, auto-adjusts to `max-w-2xl` 1-col or `max-w-4xl` 2-col when filtered to 1 or 2 cards) containing 6 `card-elevated` `.medalist-card` articles (`Subhashree Mahanta`, `Bikramjit Naik`, `Ananya Patra`, `Satyajit Dehury`, `Priyanka Munda`, `Rohan Kumar Barik`), each with tier badge + age-category badge. Includes `#medalist-empty-card` with `#medalist-reset-btn`.
5. **Milestone Summary Strip (`lines 307–324`):** 3-column static KPI counters (`4 International Podiums`, `29 National Medals`, `118 State Titles`).
6. **Footer & `#share-toast` (`lines 329–370`).**

#### Every Interactive Element on `Achievements.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.tier-filter` (4 buttons) | `All Tiers`, `International`, `National`, `State` | Filter bar (left) | `btn-3d-primary` (active) / `btn-3d-pill` (inactive) | Sets `activeTier`, updates button classes, calls `applyAchievementFilters()` | Re-grids `#medalist-grid` (1/2/3 cols) or shows `#medalist-empty-card` |
| `.age-filter` (4 buttons) | `All Ages`, `Sub-Junior`, `Junior`, `Senior` | Filter bar (right) | `btn-3d-primary` with `bg-light-secondary` (active) / `btn-3d-pill` (inactive) | Sets `activeAge`, updates button classes, calls `applyAchievementFilters()` | Combines with `activeTier` |
| `#medalist-reset-btn` | `Show All Medalists` | `#medalist-empty-card` | `btn-3d-primary` | Resets `activeTier = 'all'`, `activeAge = 'all'`, restores default active classes, calls `applyAchievementFilters()` | Shows all 6 cards |

---

### 5.3 `screens/events/Events.html` (`@node_9838153030335196829`)
- **Purpose:** Dedicated Upcoming Events & Training Camps calendar page with live keyword search, event-type filtering, age-category division filtering, and a direct link to the separate News page.
- **Line Count:** 478 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 37–132`):** `Events` highlighted active.
2. **Subpage Context Label (`lines 136–149`):** `Home / Events` (`event` icon) · `Championships & Training Camps`.
3. **Search & Quick Navigation Bar (`lines 152–176`):** `#events-search` input + 2 action links (`Upcoming Events` `#events-section`, `Go to District News Page` `../news/News.html`).
4. **Upcoming Events & Camps (`#events-section`, `lines 179–275`, `.bg-wushu-events`):** Header with `#events-filter-bar` (`.kind-filter`: `All Events`, `Championships`, `Training Camps`) and `#events-age-bar` (`.event-age-filter`: `All Ages`, `Sub-Junior`, `Junior`, `Senior`, `Combined`). `#events-list` holds 3 horizontal `.event-card` rows (`17th District Championship` [`Combined`], `State Sanda Training Camp` [`Senior`], `District Referee & Coaching Clinic` [`Combined`]), plus `#events-empty-card`.
5. **Footer & `#share-toast` (`lines 280–321`).**

#### Every Interactive Element on `Events.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#events-search` | Placeholder `Search upcoming events...` | Top search bar | `<input type="search">` | `input` listener -> `filterEvents()` checks `activeKind`, `activeAge`, and `card.textContent` | Shows `#events-empty-card` if 0 match |
| `a[href="#events-section"]` | `Upcoming Events` | Search bar quick-nav | `btn-3d-surface` with `bg-light-primary` | Scrolls to `#events-section` | Instant scroll |
| `a[href="../news/News.html"]` | `Go to District News Page` | Search bar quick-nav | `btn-3d-surface` | Navigates to `News.html` | Page load |
| `.kind-filter` (3 buttons) | `All Events`, `Championships`, `Training Camps` | `#events-filter-bar` | `btn-3d-primary` / `btn-3d-pill` | Sets `activeKind`, swaps `activeClass`/`inactiveClass`, calls `filterEvents()` | Filters cards |
| `.event-age-filter` (5 buttons) | `All Ages`, `Sub-Junior`, `Junior`, `Senior`, `Combined` | `#events-age-bar` | `btn-3d-primary` (`bg-light-secondary`) / `btn-3d-pill` | Sets `activeAge`, swaps `ageActiveClass`/`ageInactiveClass`, calls `filterEvents()` | Filters cards |
| Event card CTAs (3 `<a>` links) | `View Schedule`, `Camp Guidelines`, `Register Official` | `.event-card` right | `btn-3d-surface` | Navigates to `../home/Home.html#contact` | Page load + scroll |
| `#events-reset-btn` | `Show All Events` | `#events-empty-card` | `btn-3d-primary` | Clears `#events-search`, resets `activeKind` & `activeAge` to `'all'`, calls `filterEvents()` | Restores all 3 cards |

---

### 5.4 `screens/news/News.html` (`@node_5580242594490540065`)
- **Purpose:** Dedicated District News portal featuring keyword search, **Date-Wise News** archive filtered by month, and **Latest News** 3-column featured story cards.
- **Line Count:** 532 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 37–132`):** `News` highlighted active.
2. **Subpage Context Label (`lines 136–149`):** `Home / News` (`newspaper` icon) · `Date-Wise & Latest Bulletins`.
3. **Search & Quick Navigation Bar (`lines 152–180`):** `#news-search` input + 3 quick-nav links (`Date-Wise News` `#date-wise-news`, `Latest News` `#latest-news`, `Go to Events Page` `../events/Events.html`).
4. **Date-Wise News (`#date-wise-news`, `lines 183–260`, `.bg-wushu-news`):** `#news-date-filter-bar` with 4 `.news-date-filter` buttons (`All Dates`, `Dec 2026`, `Nov 2026`, `Oct 2026`) and `#date-news-list` with 4 `.date-news-card` rows (`04 Dec 2026`, `18 Nov 2026`, `02 Nov 2026`, `15 Oct 2026`).
5. **Latest News (`#latest-news`, `lines 263–334`):** `Newest First` badge + `#latest-news-grid` (3-col grid of `.latest-news-card` cards) + `#news-empty-card`.
6. **Footer & `#share-toast` (`lines 339–380`).**

#### Every Interactive Element on `News.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#news-search` | Placeholder `Search district news...` | Search bar | `<input type="search">` | `input` listener -> `filterNews()` filters both `.date-news-card` and `.latest-news-card` | Shows `#news-empty-card` if total visible === 0 |
| Quick-nav links (3 `<a>` links) | `Date-Wise News`, `Latest News`, `Go to Events Page` | Search bar | `btn-3d-surface` | Scrolls to `#date-wise-news` / `#latest-news`, or navigates to `../events/Events.html` | Scroll / navigation |
| `.news-date-filter` (4 buttons) | `All Dates`, `Dec 2026`, `Nov 2026`, `Oct 2026` | `#news-date-filter-bar` | Initially `btn-3d-primary` on `All Dates`, `btn-3d-pill` on others *(bug: JS swaps `btn-3d-primary` onto inactive)* | Sets `activeNewsMonth`, swaps classes, calls `filterNews()` (filters `.date-news-card` by month; `.latest-news-card` only by search) | Updates list |
| Date-news card CTAs (4 `<a>` links) | `View Photos`, `Visit Dojo`, `View Medalists`, `Dojo Timings` | `#date-news-list` | `btn-3d-surface` | Navigate to `Gallery.html`, `Dojos.html`, `Achievements.html`, `Dojos.html` | Page load |
| Latest-news card CTAs (3 `<a>` links) | `Read Report`, `Visit Dojo`, `View Medalists` | `#latest-news-grid` | `btn-3d-surface` | Navigate to `Gallery.html`, `Dojos.html`, `Achievements.html` | Page load |
| `#news-reset-btn` | `Show All News` | `#news-empty-card` | `btn-3d-primary` | Resets `activeNewsMonth = 'all'`, clears `#news-search`, restores classes, calls `filterNews()` | Restores all cards |

---

### 5.5 `screens/dojos/Dojos.html` (`@node_18197464356522316956`)
- **Purpose:** Affiliated training center directory with dropdown filter, embedded schematic SVG mini-maps, and an interactive `#dojo-map-modal`.
- **Line Count:** 491 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 35–130`):** `Dojos` highlighted active.
2. **Subpage Context Label (`lines 134–147`):** `Home / Dojos` (`location_on` icon) · `Affiliated Training Centers`.
3. **Dojo Dropdown Filter Bar (`lines 150–160`):** `#dojo-page-filter` `<select>` (`All Affiliated Dojos`, `Kalinga Nagar Dojo`, `Barbil Sports Dojo`, `Anandapur Hall`).
4. **3-Column Dojos Grid (`lines 163–281`, `.bg-wushu-dojos`):** `#dojos-grid` with 3 `card-action` `.dojo-page-card` cards, each showing image, city label, title, timings, coach/specialty, an inline `280×96` SVG mini-map with address pill, and 2 footer buttons (`View Map`, `Contact Dojo`).
5. **Footer, `#dojo-map-modal`, `#share-toast` (`lines 289–358`).**

#### Every Interactive Element on `Dojos.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#dojo-page-filter` (`<select>`) | `Select Dojo Center:` | Filter bar | `<select>` | `change` listener filters `.dojo-page-card` by `data-dojo`; switches `#dojos-grid` to `max-w-2xl` 1-col when `visible === 1` | Updates grid |
| `.dojo-map-btn` (3 buttons) | `View Map` | Each dojo card footer | `btn-3d-surface` with `map` icon | Reads `data-map-title/address/landmark/hours`, populates `#dojo-map-modal`, removes `hidden` | Opens schematic SVG map modal |
| `a[href="../home/Home.html#contact"]` (3 links) | `Contact Dojo` | Each dojo card footer | `btn-3d-surface` | Navigates to `Home.html#contact` | Page load + scroll |
| `#dojo-map-close`, backdrop, `Escape` | `Close Map` | `#dojo-map-modal` | `btn-3d-surface` with `bg-light-primary` | Adds `hidden` to `#dojo-map-modal` | Closes modal |

---

### 5.6 `screens/faqs/Faqs.html` (`@node_15191601299020415691`)
- **Purpose:** Full searchable, topic-filterable Frequently Asked Questions directory.
- **Line Count:** 495 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 37–132`):** `More` button and `FAQs` menu item highlighted active.
2. **Subpage Context Label (`lines 136–149`):** `Home / FAQs` (`help` icon) · `Admissions, Gear & Rules`.
3. **Search & Topic Filter Bar (`lines 152–175`):** `#faq-search` input + 5 `.faq-topic-btn` buttons (`All Topics`, `Admissions`, `Training & Gear`, `Competitions`, `Safety & Rules`).
4. **Full FAQ Accordion List (`lines 178–326`, `.bg-wushu-faqs`):** `#faq-list` with 10 `<details class="faq-item">` items (first open by default), `#faq-empty` empty state, and bottom `Still have questions? Contact Us` link (`../home/Home.html#contact`).
5. **Footer & `#share-toast` (`lines 331–372`).**

#### Every Interactive Element on `Faqs.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#faq-search` | Placeholder `Search questions...` | Filter bar | `<input type="search">` | `input` listener -> `filterFaqs()` checks `activeTopic` and `item.textContent` | Shows `#faq-empty` if `visibleCount === 0` |
| `.faq-topic-btn` (5 buttons) | `All Topics`, `Admissions`, `Training & Gear`, `Competitions`, `Safety & Rules` | Filter bar | `btn-3d-primary` / `btn-3d-pill` *(bug: JS inverts `btn-3d-primary` onto inactive buttons)* | Sets `activeTopic`, swaps classes, calls `filterFaqs()` | Filters 10 FAQ items |
| `.faq-item summary` (10 items) | 10 FAQ questions | `#faq-list` | `<summary>` with `expand_more` | Native `<details>` expand/collapse | Reveals answer |
| `a[href="../home/Home.html#contact"]` | `Still have questions? Contact Us` | Bottom of FAQ list | `bg-light-primary` *(missing `btn-3d-primary`)* | Navigates to `Home.html#contact` | Page load + scroll |

---

### 5.7 `screens/gallery/Gallery.html` (`@node_15287929542671034196`)
- **Purpose:** Event-album photo & video gallery with automatic symmetrical grid rebalancing (`applyGalleryFilters()`) and a unified `#album-modal` Event Album Viewer containing multi-photo and video items per event.
- **Line Count:** 845 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 37–132`):** `Gallery` highlighted active.
2. **Subpage Context Label (`lines 136–149`):** `Home / Gallery` (`photo_library` icon) · `Albums, Photos & Video Highlights`.
3. **Albums & Media Filter Bar (`lines 152–203`):**
   - 4-card Albums Strip (`.album-card-btn`): `District Championships` (`3 Photos · 2 Videos`), `Training & Camps` (`2 Photos · 2 Videos`), `Dojos & Weapons` (`3 Photos · 1 Video`), `State Squad & Podiums` (`2 Photos · 1 Video`).
   - Album Pills (`.gallery-filter-btn`): `All Albums`, `Championships`, `Training Camps`, `Dojos & Weapons`, `District Squad`.
   - Media Type Pills (`.media-filter-btn`): `All Media`, `Photos`, `Videos`.
4. **Editorial Masonry Grid (`lines 206–357`, `.bg-wushu-gallery`):** `#gallery-grid` (`grid-cols-1 md:grid-cols-6 auto-rows-[240px]`) with 8 `.gallery-card` items (5 `.gallery-open-btn` photo cards + 3 `.video-open-btn` video cards), each displaying album item-count badges and darkened contrast scrims (`via-pine-overlay/65`). When filtered (`n = 1..8`), `applyGalleryFilters()` dynamically rewrites `md:col-span-*` / `md:row-span-*` for symmetry (`6`, `3+3`, `2+2+2`, `3+3` 2x2, `3+3 / 2+2+2`, etc.).
5. **Event Album Viewer Modal (`#album-modal`, `lines 362–416`):** Powered by `EVENT_ALBUMS` JS object (16 total items across 4 albums). Includes header with in-modal `.album-modal-filter` (`All`, `Photos`, `Videos`) and `#album-modal-close`; main stage with `#album-stage-img`, `#album-stage-video-overlay` + `#album-stage-duration`, `#album-prev-btn`, `#album-next-btn`, `#album-counter`; caption bar; and `#album-thumbs` clickable thumbnail strip.
6. **Footer & `#share-toast` (`lines 419–460`).**

#### Every Interactive Element on `Gallery.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.album-card-btn` (4 cards) | Album titles + item counts | Albums strip | Bordered card button | Toggles `activeAlbum` (`album === activeAlbum ? 'all' : album`) via `setAlbumFilter()` | Adds `ring-2` to active card, re-grids `#gallery-grid` |
| `.gallery-filter-btn` (5 buttons) | `All Albums`, `Championships`, `Training Camps`, `Dojos & Weapons`, `District Squad` | Filter bar (left) | `btn-3d-primary` / `btn-3d-pill` | Calls `setAlbumFilter(album)` | Filters & re-balances grid |
| `.media-filter-btn` (3 buttons) | `All Media`, `Photos`, `Videos` | Filter bar (right) | `btn-3d-primary` (`bg-light-secondary`) / `btn-3d-pill` | Sets `activeMedia`, swaps classes, calls `applyGalleryFilters()` | Filters & re-balances grid |
| `.gallery-open-btn` & `.video-open-btn` (8 cards) | Card titles | `#gallery-grid` | Full-card button with scrim & badge | Calls `openAlbumModal(data-album, data-item-index)` -> `renderAlbumStage()` | Opens `#album-modal` at clicked item |
| `.album-modal-filter` (3 buttons) | `All`, `Photos`, `Videos` | `#album-modal` header | `btn-3d-primary` / `btn-3d-pill` | Sets `currentModalFilter`, resets `currentItemIdx = 0`, calls `renderAlbumStage()` | Filters stage & thumbnail strip |
| `#album-prev-btn` / `#album-next-btn` | `aria-label="Previous/Next item"` | `#album-modal` stage | `btn-3d-surface` `40×40px` circle | Decrements/increments `currentItemIdx` (wraps around), calls `renderAlbumStage()` (also `ArrowLeft`/`ArrowRight` keys) | Updates stage, caption, counter, active thumb |
| `#album-thumbs button` | `aria-label="<item title>"` | `#album-modal` bottom | `96×64px` thumbnail button | Sets `currentItemIdx = idx`, calls `renderAlbumStage()` | Jumps to selected item |
| `#album-modal-close`, backdrop, `Escape` | `Close` | `#album-modal` | `btn-3d-surface` | Adds `hidden` to `#album-modal` | Closes modal |

---

### 5.8 `screens/members/Members.html` (`@node_4730042672085148324`)
- **Purpose:** District governance & coaching directory with 3-tier Leadership Hierarchy Tree, role-filtered member cards, and Affiliated Bodies strip.
- **Line Count:** 550 lines.

#### Sections & Visual Structure
1. **Navbar (`lines 35–130`):** `Members` highlighted active.
2. **Subpage Context Label (`lines 134–147`):** `Home / Members` (`groups` icon) · `Leadership & Certified Coaches`.
3. **Association Leadership Hierarchy Tree (`lines 150–218`):** `section_bg_forest.webp` + dark pine scrim. 3-tier tree (`Debashis Mohanty` -> `Susmita Panda` & `Rajeshwar Munda` -> `Ananya Patra` & `Satyajit Nayak`).
4. **Role Filter Bar (`lines 221–228`):** 4 `.member-filter-btn` buttons (`All Members`, `Executive Board`, `Head Coaches`, `Referees & Judges`).
5. **Members Grid (`lines 231–310`, `.bg-wushu-members`):** `#members-grid` with 6 `.member-card` cards (`Debashis Mohanty`, `Susmita Panda`, `Rajeshwar Munda`, `Pravat Kumar Sahoo`, `Manasi Swain`, `Satyajit Nayak`).
6. **Supported By & Affiliated Bodies Strip (`lines 313–394`):** 6-column grid of white-pill SVG emblems (`Wushu Assoc. of India`, `Intl. Olympic Committee`, `The World Games`, `Team India · IOA`, `MYAS · Govt. of India`, `SAI · India`).
7. **Footer & `#share-toast` (`lines 399–440`).**

#### Every Interactive Element on `Members.html`
| Element / Selector | Exact Label | Location | Appearance | Handler / Sequence | Feedback / Failure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.member-filter-btn` (4 buttons) | `All Members`, `Executive Board`, `Head Coaches`, `Referees & Judges` | Role filter bar | `btn-3d-primary` / `btn-3d-pill` *(bug: JS inverts `btn-3d-primary` onto inactive buttons)* | Filters `.member-card` by `data-role`; switches `#members-grid` to `max-w-2xl` 1-col if `visible === 1` | Updates visible cards |

---

### 5.9 `screens/home-redesign/HomeRedesign.html` (Legacy Variant — Not on Canvas)
- **Purpose:** Earlier split-hero exploration of `Home.html` (1,803 lines).
- **Key Differences from `Home.html`:** Split 7/5 hero layout with `badge-status` (`Keonjhar District Wushu · Est. 2008`) and right-hand framed `hero_wushu_action.webp`; lacks 3D button CSS classes (`.btn-3d-*`); navbar `News` links to `#news` instead of `../news/News.html`.

---

## 6. Functional & Technical Mapping

### 6.1 Frontend-to-State Mapping (Static Prototype) `[VERIFIED]`
- **Theme Persistence:** `localStorage` key `'kdwa-theme'` (`'dark'` | `'light'`) read on page load and written by `#theme-toggle` across all 8 screens.
- **Inline Data Sources:**
  - `Home.html`: `calMonths` (4 months of events), `dojoDetails` (4 dojos + `all`), static DOM cards for news, medalists, testimonials, leadership, sponsors, FAQs.
  - `Gallery.html`: `EVENT_ALBUMS` (4 event keys, 16 media items) + 8 static DOM masonry cards.
  - `Achievements.html`, `Events.html`, `News.html`, `Dojos.html`, `Faqs.html`, `Members.html`: Static DOM cards with `data-*` filter/modal attributes.
- **Backend / Database / API:** **None** in the current workspace (`[VERIFIED]`).

### 6.2 Locked Day 4 MERN & CMS Rules (`uploads/project_context-2719fc.md`) `[PLANNED]`
When migrating to the future MERN stack (`client/` + `server/`):
- **Single Source of Truth:** Collections (`News`, `Events`, `Dojos`, `Gallery`, `Achievements`, `Members`, `Sponsors`, `Testimonials`, `FAQs`) entered once; Home Page pulls automatically.
- **Auto-Calculated Fields:** Auto-count `Certified Coaches`, `Affiliated Dojos`, `Total Medals`, `Gallery Album Media Counts`, and `Video Duration`; only `Active Athletes Count` (`480+`) is manual.
- **Relational Links:** `Dojos.headCoach` -> `Members`; `Members.reportsTo` -> `Members` (dynamic hierarchy tree).
- **Visibility & Display Controls:** `Sponsors` 2-level show/hide; `News` `Where to Show` (`Live Update + News Page`, `Live Update Only`, `News Page Only`); `Testimonials` approval toggle; `Gallery` `Highlight as Large Card` + conditional `Video Link`.

---

## 7. Verification & Audit History

- **2026-12-11 (`design-checker`):** `Achievements.html` & `Events.html` both `VERDICT: CLEAN` (`0` errors, `0` warnings) across `mobile,laptop`.
- **2026-12-10 (`design-checker`):** `Gallery.html`, `Dojos.html`, `News.html`, `Achievements.html` verified `VERDICT: CLEAN` (`0` errors).
- **2026-12-09 (`design-checker` full baseline):** `Code errors: 0`, `Rendered errors: 3` (cross-screen token drift on `card-action` and legacy `HomeRedesign.html` `badge-status`), `Warnings: 40` (non-blocking).

---

## 8. Exact Next Actions

1. **Fix Escaped-Quote Footer `News` Links:** Replace `href=\"../news/News.html\"` / `href='\"../news/News.html\"'` with `href="../news/News.html"` in `Home.html`, `Achievements.html`, `Dojos.html`, `Events.html`, `Faqs.html`, `Gallery.html`, and `Members.html`.
2. **Fix Inverted 3D Filter Button Classes in JS:** Correct `Faqs.html` (lines 485–487), `Members.html` (lines 49–51), and `News.html` (lines 466–467) so active pills get `btn-3d-primary` and inactive pills get `btn-3d-pill`; add `btn-3d-primary` to `Faqs.html` line 321 CTA.
3. **Run Full-Workspace `design-checker` Sweep** across all 8 active screens after fixes.
