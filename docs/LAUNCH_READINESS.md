# Launch Readiness & Unresolved Association Items

This document records prototype placeholders, permission dependencies, and deployment items that must be resolved before launching the Keonjhar District Wushu Association (KDWA) website into production.

## 1. Supported By / Governing Body Logos (`client/public/images/sponsors/`)
- The "Supported By" strip currently displays five **unconfirmed placeholder SVG emblems** (`wai.svg`, `myas.svg`, `sai.svg`, `oswa.svg`, `koa.svg`); these must **not** be presented as confirmed KDWA supporters without written permission.
- **Removed Unconfirmed Marks:** `ioc.svg`, `ioa.svg`, and `world-games.svg` (and Olympic rings artwork) have been removed from `client/src/data/sponsorsData.js` and `client/public/images/sponsors/`.
- **Required Action:** Confirm written affiliation/sponsorship permission for any retained body, remove any remaining organization without formal approval, and replace retained items with official approved logo files.

## 2. Placeholder Association People, Addresses & Contact Details
The following entries in `client/src/data/` are design-prototype placeholders requiring KDWA verification and consent before publication:
- **Leadership & Members (`client/src/data/membersData.js`):** Names, titles, reporting structure (`reportsTo`), bios, and photos require official KDWA roster verification and consent from each individual (and guardian consent for junior athletes).
- **Medalists & Testimonials (`client/src/data/achievementsData.js`, `client/src/data/aboutData.js`):** Athlete names, medal records, and quotes require KDWA verification and publication consent.
- **Contact Office & Dojos (`client/src/data/siteConfigData.js`, `client/src/data/dojosData.js`):** Official email (`contact@keonjharwushu.org`), phone (`+91 6766 254 810`), street addresses, timings, and map pin locations must be verified against KDWA's real offices and halls.

## 3. Site Photography & Video Highlights
- All photography in `client/public/images/` consists of AI/graphic placeholders listed in [IMAGE_PLACEHOLDERS.md](./IMAGE_PLACEHOLDERS.md).
- `VIDEO_HIGHLIGHTS` in `client/src/data/galleryData.js` currently has `videoUrl: ''` (play buttons hidden) until real KDWA YouTube highlight URLs are provided.

## 4. Hero Counters (`client/src/services/siteConfigService.js`)
- `Certified Coaches`, `Affiliated Dojos`, and `State & Natl. Medals` are now computed directly from `MEMBERS`, `DOJOS`, and `ACHIEVEMENTS` with no hardcoded floors.
- `ACTIVE_ATHLETES_COUNTER` (`480+`) remains a configured admin counter in `client/src/data/heroData.js`.

## 5. Backend, CMS & Production Deployment
- **Backend & CMS (`M10`–`M11`):** Public data currently comes from local static modules in `client/src/data/`. The contact form runs in explicit demo mode (`{ sent: false }`) until `POST /api/contact` with server-side validation and rate limiting (e.g., 5 submissions per 15 minutes) is implemented in `M10-T5`.
- **Render SPA Rewrite:** Configured in documentation (`README.md`) as `/* -> /index.html` (`Rewrite`), but **not yet deployed or verified on Render**.
- **Material Symbols Font (`client/index.html`):** Reduced from variable `wght,FILL@100..700,0..1` to the single static `opsz,wght,FILL,GRAD@24,400,0,0` font slice matching all icons used in `client/src/`.
