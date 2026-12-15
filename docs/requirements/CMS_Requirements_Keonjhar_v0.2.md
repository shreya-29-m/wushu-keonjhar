# CMS Requirements Document — Keonjhar District Wushu Association

**Name:** Shreya  
**District:** Keonjhar  
**Association:** Keonjhar District Wushu Association (KDWA)  
**Date:** December 15, 2026  
**Version:** Version 0.2  
**Supersedes / Builds on:** Version 0.1 (December 14, 2026 — preserved unchanged)

---

## Revision History

| Version | Date | Summary of Changes |
|---|---|---|
| Version 0.1 | December 14, 2026 | Initial CMS Requirements specification covering Parts A through G across all public pages, collections, messages, platform admin controls, and permissions. |
| Version 0.2 | December 15, 2026 | Added full CMS specification for the dedicated public About page (About Association, About Wushu, Official & Affiliated Organizations); documented shared Site Configuration ownership between Homepage About sections and the dedicated About page without field duplication; added top-level Admin sidebar navigation requirement for the About Page; added editable controls for About breadcrumb copy, Hero button labels (with system-controlled destinations), and Affiliated Organizations section header; added ordering, validation, backward compatibility, preservation, and cross-page acceptance criteria (Part H). |

---

## Table of Contents

- [Revision history](#revision-history)
- [Part A. Admin panel map](#part-a-admin-panel-map)
- [Part B. Page sheets](#part-b-page-sheets)
- [Part C. Messages from visitors](#part-c-messages-from-visitors)
- [Part D. Platform admin](#part-d-platform-admin)
- [Part E. Users, roles and permissions](#part-e-users-roles-and-permissions)
- [Part F. My account](#part-f-my-account)
- [Part G. Questions](#part-g-questions)
- [Part H. Version 0.2 Acceptance Criteria — Dedicated About Page and Shared Configuration](#part-h-version-02-acceptance-criteria--dedicated-about-page-and-shared-configuration)

---

## Part A. Admin panel map

Every item in the left menu of the admin panel opens one screen listed in the table below.

| Admin screen | Changes which visitor page | Type | Word |
|---|---|---|---|
| Branding | Top-left association logo, association title on every page, Footer emblem/heading, and Admin Login emblem | One | branding |
| Navbar | Top menu bar, More dropdown menu, mobile menu, and Footer Quick Links on every page | Navbar | navbar |
| Footer | Bottom Footer short intro and copyright line on every page | One | footer |
| Hero Banner | Top Hero section on the Home page | One | hero |
| Active Athletes Counter | Active Athletes box inside the Home page counters strip (?) | One | athletes |
| About Page (About Wushu & KDWA) | Dedicated About page (About Association, About Wushu, and Official & Affiliated Organizations) and the shared About Wushu / About Keonjhar District Wushu sections on the Home page | One (with ordered sub-lists) | about |
| Testimonials | Testimonials slider below the About section on the Home page | Many | testimonials |
| News & Live Updates | News page, the Announcements bar at the top, and Latest News on the Home page | Many | news |
| Events | Events page, Upcoming Schedule on the Home page, and the Home Events Calendar | Many | events |
| Dojos | Dojos page, and the Dojo dropdown, District Map, and preview cards on the Home page | Many | dojos |
| Gallery Albums | Gallery page album strip and Album viewer popup, plus Gallery preview cards on the Home page | Many | gallery |
| Gallery Photos | Photos inside the Gallery page and Album viewer popup | Many | photos |
| Gallery Videos | Videos inside the Gallery page and Album viewer popup, plus Video Highlights on the Home page (?) | Many | videos |
| Achievements | Achievements page and Championship Medalists slider on the Home page | Many | achievements |
| Members | Members page directory and Leadership Tree, plus the Leadership Tree on the Home page | Many | members |
| Sponsors / Supported By | Supported By logos strip on the Home page and the Members page | Many | sponsors |
| FAQs | FAQs page and the FAQ preview accordion on the Home page | Many | faqs |
| Contact Details | Contact page, the Contact section on the Home page, and the Footer contact details | One | contact |
| Contact Messages | Visitor inquiry form on the Contact page and the Home page | Sent by visitors | messages |
| Site Settings | Supported By strip toggle, Sponsors Strip heading, and Home card counts | Settings | settings |
| Users | Admin panel only (not shown on the visitor website) (?) | Account | users |
| Roles | Admin panel only (not shown on the visitor website) (?) | Account | roles |
| My Account | Admin panel only — login, logout, and change own password (not shown on the visitor website) | Account | — (self-service) |

### How the rest of the visitor website maps to this list

- **Shared About page and Home About sections (single source, no duplication):**
  - The dedicated About page and the Home page About sections share one single About configuration (word: about), split into About Wushu and About Association. Admins edit shared fields once, and both pages update together.
  - To prevent administrators from having to search inside general settings, the main Admin left navigation must show a dedicated, clearly discoverable top-level About Page entry (gated by about.view) that opens the existing About Association and About Wushu editors directly—reusing the existing database structure and about permissions without duplicating fields or creating a second database record.
- **Home page previews (no separate admin screens or permissions):**
  - Latest News on the Home page is pulled automatically from News & Live Updates (news).
  - Dojo dropdown, District Map, and Dojos & Gallery preview cards on the Home page are pulled from Dojos (dojos) and Gallery Albums (gallery).
  - Upcoming Schedule and the Events Calendar on the Home page are built directly from Events (events).
  - Video Highlights on the Home page are pulled from Gallery Videos (videos).
  - Championship Medalists on the Home page are pulled from Achievements (achievements).
  - Association Leadership Tree on the Home page is built automatically from Members (members) using each person's reporting manager.
  - The FAQ preview accordion on the Home page is pulled from FAQs (faqs).
- **Numbers the website counts automatically (not typed by an admin):**
  - Certified Coaches and Affiliated Dojos in the Home counters strip are counted from Members (?) and Dojos.
  - Medal totals in the Home counters strip and on the Achievements page come from Achievements (?).
  - Photos per album and Videos per album badges on the Gallery page are counted from Gallery Photos and Gallery Videos.
- **What stays fixed in code, and why:**
  - **Page web addresses and menu order:** The nine visitor pages, their web addresses, and the single-row desktop menu order stay fixed in code so links never break and the header stays clean. Admins only rename the menu labels (Navbar screen).
  - **Navigation helpers and filter buttons:** General page breadcrumbs (except the configurable About Page breadcrumb specified in Sheet 6), search boxes, filter buttons (All Dates, All Events, All Ages, All Topics), quick-jump buttons, and the bottom "Still have questions? Contact Us" button on the FAQs page stay fixed in code because they are page navigation controls.
  - **System-controlled CTA destinations:** Fixed button targets such as the About Page Hero buttons (pointing to the Dojos page and Contact page) stay system-controlled in code unless explicit routing requirements say otherwise, even when their button labels are editable.
  - **Contact form questions and topic list:** The inquiry form labels and topic choices (Get Your Dojo Featured, Dojo Admission & Introductory Session, District Championship & Sanda Camp, Coaching & Officiating Certification, Sponsorship & School Outreach, General Inquiry) stay fixed in code so incoming inquiries stay consistent and clearly grouped.
  - **Browser tools and fallback screens:** The light/dark theme button, Share button and "Page link ready to share" notice, Announcements bar Pause/Play button, loading message while pages open, the Keonjhar district map outline shape (pin positions marked ?), and the "Page Not Found" screen stay fixed in code because they are built-in website controls.
  - **Static wrapper labels:** Fixed section titles like "Quick Links", "Contact Office", and "Association Leadership Tree" stay fixed in code unless the team asks to make them editable (?). (Note: "Supported By:" heading above the Sponsors strip is editable under Site Settings.)

---

## Part B. Page sheets

---

### Sheet 1: Branding (branding)

#### 1. Name and word
Branding, branding.

#### 2. What the visitor sees
The association emblem, short name, and subtitle in the top bar on every page, plus the matching emblem and full association name in the Footer and on the Admin Login page. Updating the Association Logo in Branding updates every place that displays the emblem at once.

![Branding](screenshots/branding.png)

#### 3. Type
One.

#### 4. Fields
- Association Logo: image, required, 1 image. Example: Keonjhar District Wushu Association circular crest.
- Association Logo Alt Text: short text, optional, max 160 characters. Example: "Keonjhar District Wushu Association official crest".
- Association Short Name: short text, required, max 60 characters. Example: "Keonjhar Wushu".
- Association Subtitle: short text, required, max 60 characters. Example: "District Association".
- Association Full Name: short text, required, max 120 characters. Example: "Keonjhar District Wushu Association".

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
- Association Logo: stored on Cloudinary (PNG, SVG, WebP, or JPG, max 2 MB).

#### 8. Checks when saving
- Association Short Name, Association Subtitle, and Association Full Name cannot be blank.
- If a name goes past its limit, the form stops saving and shows "Must be 60 characters or fewer" or "Must be 120 characters or fewer".

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
branding.view, branding.edit.

---

### Sheet 2: Navbar (navbar)

#### 1. Name and word
Navbar, navbar.

#### 2. What the visitor sees
The menu links in the top bar, the items inside the More menu, the mobile menu drawer, and the Quick Links list in the Footer. The order and page destinations stay fixed in code; the admin can only rename the labels.

![Navbar](screenshots/navbar.png)

#### 3. Type
Navbar.

#### 4. Fields
- Home Label: short text, required, max 24 characters. Example: "Home".
- About Label: short text, required, max 24 characters. Example: "About".
- News Label: short text, required, max 24 characters. Example: "News".
- Events Label: short text, required, max 24 characters. Example: "Events".
- Gallery Label: short text, required, max 24 characters. Example: "Gallery".
- Dojos Label: short text, required, max 24 characters. Example: "Dojos".
- Members Label: short text, required, max 24 characters. Example: "Members".
- Achievements Label: short text, required, max 24 characters. Example: "Achievements".
- FAQs Label: short text, required, max 24 characters. Example: "FAQs".
- Contact Label: short text, required, max 24 characters. Example: "Contact".

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- No menu label can be left empty.
- Any label longer than 24 characters shows "Menu label cannot exceed 24 characters" so the top menu still fits on one row.

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
navbar.view, navbar.edit.

---

### Sheet 3: Footer (footer)

#### 1. Name and word
Footer, footer.

#### 2. What the visitor sees
The bottom footer shown on every page. The Footer reads the office address, official email, and official phone automatically from Contact details (Sheet 18) and Quick Links from Navbar (Sheet 2), so those details are never typed twice.

![Footer](screenshots/footer.png)

#### 3. Type
One.

#### 4. Fields
- Short Intro: long text, required, max 400 characters. Example: "Dedicated to grassroots martial arts development, certified coaching, and fair play across Keonjhar District."
- Copyright Line: short text, required, max 200 characters. Example: "© 2026 Keonjhar District Wushu Association. Affiliated to Odisha State Wushu Association."

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- Short Intro and Copyright Line cannot be empty.
- Going over the character limit shows "Short Intro max 400 characters" or "Copyright Line max 200 characters".

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
footer.view, footer.edit.

---

### Sheet 4: Hero Banner (hero)

#### 1. Name and word
Hero Banner, hero.

#### 2. What the visitor sees
The large top banner on the Home page showing the background photo, main headline, short intro paragraph, and two main buttons.

![Hero Banner](screenshots/hero.png)

#### 3. Type
One.

#### 4. Fields
- Main Headline: short text, required, max 160 characters. Example: "Discipline, Heritage & Martial Excellence".
- Short Intro: long text, required, max 500 characters. Example: "Nurturing champions across Keonjhar District through traditional Taolu forms and competitive Sanda sparring. Affiliated with the Odisha State Wushu Association since 2008."
- Background Photo: image, required, 1 image. Example: group of Keonjhar athletes performing Wushu forms.
- Background Photo Alt Text: short text, required, max 150 characters. Example: "Keonjhar Wushu athletes performing synchronized Taolu forms".
- First Button Text: short text, required, max 30 characters. Example: "Explore Events".
- First Button Destination: pick from another list (Events Page, Dojos Page, News Page, Contact Section), required. Example: "Events Page".
- Second Button Text: short text, required, max 30 characters. Example: "Explore Dojos".
- Second Button Destination: pick from another list (Dojos Page, Events Page, News Page, Contact Section), required. Example: "Dojos Page".

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
- Background Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Background Photo Alt Text for visitors using screen readers.

#### 8. Checks when saving
- All required text, photo, and button destination fields must be filled in.
- A headline over 160 characters shows "Main Headline cannot exceed 160 characters".

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
hero.view, hero.edit.

---

### Sheet 5: Active Athletes Counter (athletes) ?

#### 1. Name and word
Active Athletes Counter, athletes. (Marked ? — confirm whether the team wants this count typed here or counted automatically from an athlete list.)

#### 2. What the visitor sees
The "480+ Active Athletes" counter in the 4-box stats strip at the bottom of the Home hero banner. The other three counters (Certified Coaches, Affiliated Dojos, and Medals) are counted by the website automatically.

![Active Athletes Counter](screenshots/athletes.png)

#### 3. Type
One.

#### 4. Fields
- Active Athletes Count (?): number, required, 0 to 99999. Example: 480.
- Show "+" Sign Next to Number: yes or no, optional. Example: Yes.
- Counter Label: short text, required, max 30 characters. Example: "Active Athletes".

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- Active Athletes Count must be a whole number between 0 and 99999; otherwise the form shows "Enter a valid number between 0 and 99999".
- Counter Label cannot be blank.

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
athletes.view, athletes.edit (if kept manual; see Part G ?).

---

### Sheet 6: About Page — About Wushu & KDWA (about)

#### 1. Name and word
About Page (About Wushu & KDWA), about.

#### 2. What the visitor sees
One unified About content source powering **both** the two-part About section on the Home page and the **dedicated public About page** (reached via "Know More" on the Home page or the "About" dropdown in the top bar):

1. **Home page About sections:**
   - About Wushu preview: photo, heading, simple explanation, and the two style summary cards (Taolu and Sanda).
   - About Keonjhar District Wushu preview: heritage tag, heading, intro paragraph, Purpose / Vision / Mission dropdown accordions, and captioned dojo photo.
2. **Dedicated About page (three visitor sections):**
   - **About Association section:** Configurable page breadcrumb bar (title and subtitle), association intro hero with photo, caption, and primary/secondary action buttons ("Explore Dojos" and "Contact Us"), followed by the Association detail blocks (Background & Heritage, Core Objectives, Key Programs & Activities, Key Milestones & Impact).
   - **About Wushu section:** Shared Wushu heading and intro explanation, followed by the Wushu detail blocks (What Is Wushu, History & Origin, Disciplines & Forms, Growth in India, Odisha & Keonjhar).
   - **Official & Affiliated Organizations section:** Configurable section heading and subtitle, followed by clickable external organization link cards (IWUF, WAI, MYAS, and Sports & Youth Services Dept., Govt. of Odisha).

![About Wushu and KDWA](screenshots/about.png)

#### 3. Type
One (single shared configuration document with ordered sub-collections for About detail blocks and Affiliated Organization links).

#### 4. Fields

**Shared SiteConfig Architecture — No Field Duplication:**
All Home About and dedicated About page content belongs to the single About configuration under word about. Shared fields must never be duplicated into separate Homepage and About Page copies.

**A. Shared fields (editing updates BOTH the Home page About section and the dedicated About page):**
- Wushu Section Heading: short text, required, max 100 characters. Example: "About Wushu".
- Simple Explanation: long text, required, max 800 characters. Example: "Wushu is a modern, globally recognized Chinese martial art and fitness sport..."
- Established Tag: short text, required, max 80 characters. Example: "Est. 2008 · Keonjhar, Odisha".
- Association Section Heading: short text, required, max 100 characters. Example: "About Keonjhar District Wushu".
- Association Intro: long text, required, max 800 characters. Example: "Affiliated with the Odisha State Wushu Association, we are the official district body..."
- Association Side Photo: image, required, 1 image. Example: inside view of Kalinga Nagar Central Dojo.
- Association Side Photo Alt Text: short text, required, max 160 characters. Example: "Athletes practicing synchronized Wushu Taolu stances inside Kalinga Nagar Central Dojo".
- Photo Caption Title: short text, optional, max 100 characters. Example: "Taolu & Sanda Excellence".
- Photo Caption: short text, optional, max 100 characters. Example: "Keonjhar Central Dojo".

**B. Homepage-exclusive fields (editing updates ONLY the Home page About section):**
- Wushu Side Photo: image, required, 1 image. Example: traditional Wushu weapons rack photo.
- Wushu Side Photo Alt Text: short text, required, max 160 characters. Example: "Traditional Wushu practice weapons and beginner training equipment".
- Style 1 Title: short text, required, max 100 characters. Example: "1. Forms & Movement (Taolu)".
- Style 1 Explanation: long text, required, max 500 characters. Example: "Graceful athletic routines that improve posture, speed, and coordination without physical contact."
- Style 2 Title: short text, required, max 100 characters. Example: "2. Padded Sparring (Sanda)".
- Style 2 Explanation: long text, required, max 500 characters. Example: "Point-based friendly sparring with full protective gear that teaches reflexes and self-defense."
- Purpose: long text, required, max 400 characters. Example: "Deliver structured, safe, and accessible martial arts training to youth across every block of Keonjhar District."
- Vision: long text, required, max 400 characters. Example: "Establish Keonjhar as a premier grassroots hub shaping disciplined athletes for state, national, and international podiums."
- Mission: long text, required, max 400 characters. Example: "Nurture talent through certified NIS coaching, IWUF-standard mats, and inclusive school outreach camps."

**C. Dedicated About page-exclusive fields (editing updates ONLY the public About page):**
- Page Breadcrumb Title (v0.2): short text, required, max 60 characters. Default / Example: "About KDWA".
- Page Breadcrumb Subtitle (v0.2): short text, optional, max 140 characters. Default / Example: "Heritage, Wushu Disciplines & Official Affiliations Since 2008".
- Primary Hero Button Label (v0.2): short text, required, max 30 characters. Default / Example: "Explore Dojos". (Destination remains system-controlled to the Dojos page.)
- Secondary Hero Button Label (v0.2): short text, required, max 30 characters. Default / Example: "Contact Us". (Destination remains system-controlled to the Contact page.)
- Association Content Blocks (repeatable ordered list — initially 4 preserved blocks: Association Background & Heritage, Core Objectives, Key Programs & Activities, Key Milestones & Impact):
  - Block Subtitle / Label: short text, optional, max 120 characters. Example: "District Governing Body Since 2008".
  - Block Title: short text, required, max 160 characters. Example: "Association Background & Heritage".
  - Paragraphs (Body): list of long-text paragraphs, optional.
  - Bullet Points: list of short bullet strings, optional.
- About Wushu Content Blocks (repeatable ordered list — initially 4 preserved blocks: Modern Martial Art & Competitive Sport, From Classical Traditions to Organized Sport, Taolu Sanda Taijiquan & Traditional Weapons, Grassroots Pathways Across District & State Arenas):
  - Block Subtitle / Label: short text, optional, max 120 characters. Example: "What Is Wushu?".
  - Block Title: short text, required, max 160 characters. Example: "Modern Martial Art & Competitive Sport".
  - Paragraphs (Body): list of long-text paragraphs, optional.
  - Bullet Points: list of short bullet strings, optional.
- Affiliated Organizations Section Heading (v0.2): short text, required, max 80 characters. Default / Example: "Official & Affiliated Organizations".
- Affiliated Organizations Section Subtitle (v0.2): short text, optional, max 160 characters. Default / Example: "Recognized national, state, and international Wushu & sports bodies.".
- Affiliated Organization Links (repeatable ordered list — initially 4 preserved links: IWUF, WAI, MYAS, Sports & Youth Services Dept. Govt. of Odisha):
  - Organization Name: short text, required, max 140 characters. Example: "International Wushu Federation (IWUF)".
  - Role / Description: short text, optional, max 180 characters. Example: "Global Governing Body & Competition Rules".
  - Official Website URL: link URL, required, max 400 characters. Example: "https://www.iwuf.org/".

#### 5. The list screen and Admin Panel discoverability (v0.2)
- Main Admin Navigation Requirement: Even though About is a single shared configuration rather than a paginated collection, the main left Admin sidebar must provide a dedicated, top-level **About Page** entry (visible to any administrator with about.view) rather than burying About exclusively inside Website Settings.
- Opening that dedicated About Page entry presents the **existing** About Association and About Wushu editors side-by-side or via clear sub-tabs, backed by the same single SiteConfig document and permissions with zero duplicate fields or duplicate editors.

#### 6. Order
- The two top-level About sections stay in fixed layout order on both the Home page and the About page.
- Within the dedicated About page, admins can add, edit, remove, and reorder (Move Up / Move Down) individual Association Content Blocks, About Wushu Content Blocks, and Affiliated Organization Links. Items render on the public About page strictly in the saved array order.

#### 7. Uploads
- Wushu Side Photo and Association Side Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB each (1 image per slot). Both require accessible alt text describing what the photo shows.

#### 8. Checks when saving
- Required shared headings, intros, photos, alt texts, Purpose / Vision / Mission texts, Page Breadcrumb Title, Primary/Secondary Hero Button Labels, and Affiliated Organizations Section Heading cannot be blank.
- Every item inside Association Content Blocks or About Wushu Content Blocks must have a non-empty Title; blank lines inside paragraph or bullet lists are stripped on save.
- Every item inside Affiliated Organization Links must have a non-empty Organization Name and a valid external URL starting with https:// or http:// (unsafe schemes such as javascript: or data: are rejected).
- Hero button destinations remain system-controlled (Dojos page and Contact page) and cannot be overridden with arbitrary URLs through this screen.
- Exceeding character limits returns a clear validation error without discarding valid edits.

#### 9. Hide/Show, Backward Compatibility & Content Preservation
- The parent About Page section is always published (no top-level Hide/Show or Delete on the About configuration itself). Individual blocks inside Association Content Blocks, About Wushu Content Blocks, and Affiliated Organization Links can be added, edited, reordered, or removed cleanly.
- **Backward Compatibility & Preservation of Existing Records:**
  - All 8 existing About blocks and all 4 existing Affiliated Organization links must be preserved verbatim when migrating or initializing legacy configuration records.
  - Database migrations and runtime fallbacks must distinguish **missing fields** (undefined on legacy documents, which safely backfill from baseline defaults) from **intentionally empty arrays** (where an administrator removed all items and saved an empty list), and must never overwrite customized administrator content.

#### 10. Permissions
about.view, about.edit. (Both the dedicated About Page sidebar entry and the Website Settings tabs for About Wushu and About Association share the exact same about.view and about.edit permissions, enforced on the backend API as well as the frontend UI.)

---

### Sheet 7: Testimonials (testimonials)

#### 1. Name and word
Testimonials, testimonials.

#### 2. What the visitor sees
The scrollable Testimonials cards below the About section on the Home page showing quotes from parents, athletes, coaches, and teachers.

![Testimonials](screenshots/testimonials.png)

#### 3. Type
Many.

#### 4. Fields
- Person Display Name: short text, required, max 80 characters. Example: "Smita Mahanta".
- Role: pick from another list (Athlete, Parent, Coach, Alumni, Others), required. Example: "Parent".
- Role Display Label: short text, optional, max 60 characters. Example: "Athlete Parent".
- Testimonial: long text, required, max 400 characters. Example: "Training at Kalinga Nagar Dojo gave my daughter the discipline and confidence to win gold at the State Meet."
- Display Order: number, optional, 1 to 999. Example: 1.

#### 5. The list screen
Columns: Person Display Name, Role, Testimonial preview, Display Order, and Shown or Hidden. Search by person name or quote text. Filter by Role. 20 items on one page.

#### 6. Order
Ordered by Display Order, smallest number first. If two have the same number or none is set, the older entry comes first. Admins can change Display Order when editing.

#### 7. Uploads
None.

#### 8. Checks when saving
- Person Display Name, Role, and Testimonial cannot be blank.
- Quote over 400 characters shows "Testimonial cannot exceed 400 characters".

#### 9. Hide/Show and Delete
New testimonials start shown right away because there is no approval step. Delete asks "Delete testimonial from [Person Display Name]? This cannot be undone." Nothing else is linked to a testimonial. If the list is empty, no testimonial cards appear.

#### 10. Permissions
testimonials.view, testimonials.create, testimonials.edit, testimonials.hide, testimonials.delete.

---

### Sheet 8: News & Live Updates (news)

#### 1. Name and word
News & Live Updates, news.

#### 2. What the visitor sees
The News page (both Date-Wise News and the top-3 Latest News cards), plus Latest News on the Home page and the Announcements bar at the top of every page.

![News and Live Updates](screenshots/news.png)

#### 3. Type
Many.

#### 4. Fields
- Headline: short text, required, max 160 characters. Example: "Winter Camp Concludes".
- Publish Date: date, required. Example: 2026-12-04.
- Category: pick from another list (Facility, Training, Selection, Admissions, Championship, General), required. Example: "Training".
- Where to Show (?): pick from another list (Live Update + News Page, Live Update Only, News Page Only), required (?). Example: "Live Update + News Page".
- Short Summary: long text, required when shown on News Page (optional for Live Update Only), max 600 characters. Example: "Over 140 junior athletes completed the seven-day morning intensive in Keonjhar Indoor Stadium."
- Cover Photo: image, optional (recommended when shown on News Page; not required for Live Update Only), 1 image. Example: athletes practicing Wushu stances at winter camp.
- Cover Photo Alt Text: short text, optional (recommended whenever a Cover Photo is set), max 150 characters. Example: "Winter Taolu conditioning camp".
- Action Button Text: short text, optional, max 50 characters. Example: "View Photos".
- Action Button Destination: pick from another list (Dojos Page, Events Page, Gallery Page, Achievements Page, Contact Section), optional. Example: "Gallery Page".

#### 5. The list screen
Columns: Headline, Publish Date, Category, Where to Show, and Shown or Hidden. Search by Headline or summary. Filter by Category and Publish Month. 20 items on one page.

#### 6. Order
Newest Publish Date first. Admins can change order by changing the Publish Date. On the Announcements bar, only the newest 5 visible live updates appear so old announcements do not accumulate forever.

#### 7. Uploads
- Cover Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Cover Photo Alt Text.

#### 8. Checks when saving
- Required fields cannot be empty.
- Action Button Text and Action Button Destination must either both be filled in or both be left blank; filling only one shows "Fill in both Action Button Text and Destination, or leave both blank."

#### 9. Hide/Show and Delete
A new news item starts shown so district news appears right away. Delete asks "Delete news post '[Headline]'? This cannot be undone." Deleting removes it from the News page, Home page preview, and top Announcements bar. When no news matches or the list is empty, the visitor sees "No matching news found" with a "Show All News" button.

#### 10. Permissions
news.view, news.create, news.edit, news.hide, news.delete.

---

### Sheet 9: Events (events)

#### 1. Name and word
Events, events.

#### 2. What the visitor sees
The searchable and filterable Events page, plus the Upcoming Schedule slider and interactive Events Calendar on the Home page. Calendar entries are created automatically from each event's start and end dates.

![Events](screenshots/events.png)

#### 3. Type
Many.

#### 4. Fields
- Event Title: short text, required, max 120 characters. Example: "17th Keonjhar District Championship".
- Event Type: pick from another list (Championship, Training Camp, Showcase), required. Example: "Championship".
- Age Category: pick from another list (Sub-Junior, Junior, Senior, Combined), required. Example: "Combined".
- Start Date: date, required. Example: 2026-02-14.
- End Date: date, optional. Example: 2026-02-16.
- Start Time (?): short text or time picker (?), required, 24-hour time. Example: "08:00".
- End Time (?): short text or time picker (?), optional, 24-hour time. Example: "18:00".
- Venue / Location: short text, required, max 120 characters. Example: "Keonjhar Indoor Stadium".
- Short Description: long text, required, max 400 characters. Example: "Sub-junior, junior, and senior Taolu & Sanda bouts at Keonjhar Indoor Stadium."
- Event Photo: image, required, 1 image. Example: Keonjhar District Wushu Championship arena floor.
- Event Photo Alt Text: short text, required, max 150 characters. Example: "Keonjhar District Wushu Championship arena".
- Button Text: short text, required, max 30 characters. Example: "View Schedule".
- Button Destination: pick from another list (Contact Section, Dojos Page, Gallery Page, News Page, Achievements Page), required. Example: "Contact Section".

#### 5. The list screen
Columns: Event Title, Event Type, Age Category, Start Date, Venue / Location, and Shown or Hidden. Search by title or venue. Filter by Event Type and Age Category. 20 items on one page.

#### 6. Order
Soonest Start Date first. Admins change order by changing Start Date. The Home Upcoming Schedule displays ongoing or future events (end date or start date on or after today), falling back to recent events only if no upcoming dates are scheduled yet, while all visible events stay searchable on the Events page.

#### 7. Uploads
- Event Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Event Photo Alt Text.

#### 8. Checks when saving
- Required fields cannot be blank.
- If End Date is before Start Date, saving fails with "End Date cannot be earlier than Start Date."
- On a single-day event, if End Time is earlier than Start Time, saving fails with "End Time must be after Start Time."

#### 9. Hide/Show and Delete
A new event starts shown right away. Delete asks "Delete event '[Event Title]'? This cannot be undone." Hiding or deleting an event also removes its dates from the Home Events Calendar. If the list is empty, visitors see "No events match your filters" with a "Show All Events" button.

#### 10. Permissions
events.view, events.create, events.edit, events.hide, events.delete.

---

### Sheet 10: Dojos (dojos)

#### 1. Name and word
Dojos, dojos.

#### 2. What the visitor sees
The Dojos page showing each training center card with its coach, timings, mini-map, "View Map" popup, and "Contact Dojo" button, plus the Dojo selector dropdown, interactive District Map, and preview cards on the Home page.

![Dojos](screenshots/dojos.png)

#### 3. Type
Many.

#### 4. Fields
- Dojo Name: short text, required, max 80 characters. Example: "Kalinga Nagar Dojo".
- Full Dojo Name: short text, optional, max 120 characters. Example: "Kalinga Nagar Central Dojo".
- Town / Area: pick from another list (Keonjhar Town, Barbil, Anandapur, Joda, Champua), required. Example: "Keonjhar Town".
- Head Coach: pick from another list (Members list), required. Example: "Debashis Mohanty".
- Training Styles: pick from another list (multi-select: Taolu, Sanda, Weapons, Taijiquan), required. Example: "Taolu, Weapons".
- Morning Start Time (?): short text or time picker (?), optional. Example: "06:00".
- Morning End Time (?): short text or time picker (?), optional. Example: "08:00".
- Evening Start Time (?): short text or time picker (?), optional. Example: "17:00".
- Evening End Time (?): short text or time picker (?), optional. Example: "19:30".
- Dojo Photo: image, required, 1 image. Example: inside view of Kalinga Nagar Central Dojo.
- Dojo Photo Alt Text: short text, required, max 150 characters. Example: "Kalinga Nagar Central Dojo interior with mats and weapon racks".
- Full Address: long text, required, max 250 characters. Example: "Keonjhar Indoor Stadium, Mining Road, Keonjhar 758001".
- Nearby Landmark: short text, optional, max 100 characters. Example: "Opposite District Sports Office".
- Short Map Label: short text, required, max 80 characters. Example: "Mining Road · Keonjhar".
- Display Order: number, optional, minimum 1 (headquarters uses 1 so it stays first). Example: 1.
- Open question (?): whether map pin coordinates on the illustrated Home District Map stay fixed per town or become editable fields here.

#### 5. The list screen
Columns: Dojo Name, Town / Area, Head Coach, Training Styles, and Shown or Hidden. Search by name, coach, or address. Filter by Town / Area and Training Style. 20 items on one page.

#### 6. Order
Ordered by Display Order (smallest number first, so district headquarters stays first, then other town centers alphabetically).

#### 7. Uploads
- Dojo Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Dojo Photo Alt Text.

#### 8. Checks when saving
- Required fields and at least one Training Style must be filled in.
- If a morning or evening Start Time is entered, its matching End Time must be later than Start Time.

#### 9. Hide/Show and Delete
A new dojo starts shown and updates the Home Affiliated Dojos count automatically. Delete asks "Delete dojo '[Dojo Name]'? Any members assigned to this dojo will have their Assigned Dojo cleared." Members linked to that dojo keep their member record with Assigned Dojo left blank. If the list is empty, visitors see no dojo cards.

#### 10. Permissions
dojos.view, dojos.create, dojos.edit, dojos.hide, dojos.delete.

---

### Sheet 11: Gallery Albums (gallery)

#### 1. Name and word
Gallery Albums, gallery.

#### 2. What the visitor sees
The 4-card Albums strip and album filter buttons on the Gallery page, plus the Album viewer popup that opens when any album item is clicked. Photo and video counts per album are calculated automatically.

![Gallery Albums](screenshots/gallery.png)

#### 3. Type
Many.

#### 4. Fields
- Album Name: short text, required, max 80 characters. Example: "District Championships".
- Album Cover Photo: image, required, 1 image. Example: District Championship opening ceremony photo.
- Album Cover Alt Text: short text, required, max 150 characters. Example: "Athletes lined up at the 17th District Wushu Championship".

#### 5. The list screen
Columns: Cover thumbnail, Album Name, computed Photos and Videos counts, and Shown or Hidden. Search by Album Name. 20 items on one page. No extra filters needed.

#### 6. Order
Ordered in the order created (oldest album first across the 4-card strip).

#### 7. Uploads
- Album Cover Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Album Cover Alt Text.

#### 8. Checks when saving
- Album Name, Album Cover Photo, and Album Cover Alt Text cannot be empty.
- Using an existing Album Name shows "An album with this name already exists."

#### 9. Hide/Show and Delete
A new album starts shown right away so photos and videos can be placed inside it. Hiding an album hides the album and its items on the website without deleting the photos or videos inside it. If an album still has photos or videos inside it, Delete stops and says "Move or delete all photos and videos in this album first." If empty, Delete asks "Delete album '[Album Name]'? This cannot be undone." If no albums are shown, the visitor sees no album cards.

#### 10. Permissions
gallery.view, gallery.create, gallery.edit, gallery.hide, gallery.delete.

---

### Sheet 12: Gallery Photos (photos)

#### 1. Name and word
Gallery Photos, photos.

#### 2. What the visitor sees
Photo cards in the Gallery page grid (when viewing All Media or Photos) and inside the Album viewer popup with title, album name, and short caption.

![Gallery Photos](screenshots/photos.png)

#### 3. Type
Many.

#### 4. Fields
- Assigned Albums: pick one or more albums from Gallery Albums, required. An uploaded photo can belong to multiple albums without duplicating the file in Cloudinary. Example: "District Championships, State Squad & Podiums".
- Title: short text, required, max 160 characters. Example: "Opening Ceremony March-Past".
- Capture Date: date, required. Example: 2026-02-14.
- Short Caption: short text, optional, max 200 characters. Example: "17th District Championship · Keonjhar".
- Photo: image, required, 1 image. Example: championship opening ceremony march-past photo.
- Photo Alt Text: short text, optional, max 160 characters. Example: "Wushu athletes performing synchronized form during opening ceremony".

#### 5. The list screen
Columns: Thumbnail, Title, Assigned Albums, Capture Date, and Shown or Hidden. Search by Title or Short Caption. Filter by Album. 24 items on one page.

#### 6. Order
Newest Capture Date first. Admins change order by changing the Capture Date.

#### 7. Uploads
- Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image per entry). Requires Photo Alt Text.

#### 8. Checks when saving
- Album, Title, Capture Date, Photo, and Photo Alt Text cannot be blank.
- Selected Album must exist.

#### 9. Hide/Show and Delete
New photos start shown right away because they are ready once uploaded. Delete asks "Delete photo '[Title]'? This cannot be undone." Deleting updates the parent album's photo count automatically. When no photos match, visitors see "No media items match these filters" with a "Show All Media" button.

#### 10. Permissions
photos.view, photos.create, photos.edit, photos.hide, photos.delete.

---

### Sheet 13: Gallery Videos (videos) ?

#### 1. Name and word
Gallery Videos, videos. (How videos are stored and linked is marked ? — see Part G.)

#### 2. What the visitor sees
Video cards on the Gallery page (under All Media or Videos and inside the Album viewer popup) plus the 3 Video Highlights cards on the Home page. Clicking a video with a valid video link plays it immediately inside the popup player; a video card without a video link shows no fake play button and opens the cover image and title cleanly.

![Gallery Videos](screenshots/videos.png)

#### 3. Type
Many.

#### 4. Fields
- Album: pick from another list (Gallery Albums), required. Example: "District Championships".
- Title: short text, required, max 120 characters. Example: "Changquan Gold Routine — Subhashree Mahanta".
- Capture Date: date, required. Example: 2026-02-15.
- Short Caption: short text, optional, max 150 characters. Example: "South Asian Championship · 02:18".
- Video Cover Photo: image, required, 1 image. Example: still frame from Changquan routine.
- Video Cover Alt Text: short text, required, max 150 characters. Example: "Changquan Gold Routine video highlight thumbnail".
- Video Link (?): link (approved video link or hosted video file — ?), required (?), max 300 characters. Example: "https://www.youtube.com/watch?v=example1234" (left empty until verified association videos are ready).
- Duration (?): short text (manual entry vs auto-read from video — ?), optional, max 10 characters. Example: "02:18".

#### 5. The list screen
Columns: Cover thumbnail, Title, Album, Capture Date, Has Video Link (Yes / No), and Shown or Hidden. Search by Title or Short Caption. Filter by Album. 20 items on one page.

#### 6. Order
Newest Capture Date first.

#### 7. Uploads
- Video Cover Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Video Cover Alt Text.
- Video storage (?): undecided (?) — currently only verified YouTube links play in a privacy-safe player; direct video uploads will follow the team's decision in Part G.

#### 8. Checks when saving
- Album, Title, Capture Date, Video Cover Photo, and Video Cover Alt Text cannot be empty.
- If a Video Link is entered, it must start with https:// and point to an approved video link; otherwise it refuses and shows "Enter a valid https:// YouTube link."

#### 9. Hide/Show and Delete
New video items start shown right away. Delete asks "Delete video '[Title]'? This cannot be undone." Deleting updates the parent album's video count and removes it from Home Video Highlights. If empty, the Gallery page shows "No media items match these filters" with a reset button.

#### 10. Permissions
videos.view, videos.create, videos.edit, videos.hide, videos.delete.

---

### Sheet 14: Achievements (achievements)

#### 1. Name and word
Achievements, achievements.

#### 2. What the visitor sees
The Achievements page with Championship Medalists cards, Tier and Age filters, and the 3-card Medal Summary strip at the bottom, plus the Championship Medalists slider on the Home page.

![Achievements](screenshots/achievements.png)

#### 3. Type
Many.

#### 4. Fields
- Athlete Name: short text, required, max 80 characters. Example: "Subhashree Mahanta".
- Age Category: pick from another list (Sub-Junior, Junior, Senior), required. Example: "Senior".
- Competition Level: pick from another list (International, National, State), required. Example: "International".
- Medal Won: pick from another list (Gold, Silver, Bronze), required. Example: "Gold".
- Event / Championship Name: short text, required, max 120 characters. Example: "South Asian Wushu".
- Achievement Summary: long text, required, max 300 characters. Example: "Changquan & Jianshu champion representing India from Keonjhar Town."
- Athlete Photo: image, required, 1 image. Example: Subhashree Mahanta holding medal.
- Athlete Photo Alt Text: short text, required, max 150 characters. Example: "Subhashree Mahanta holding international gold medal".

#### 5. The list screen
Columns: Athlete Name, Competition Level, Age Category, Medal Won, Event Name, and Shown or Hidden. Search by Athlete Name or Event Name. Filter by Competition Level and Age Category. 20 items on one page.

#### 6. Order
Ordered by competition level (International, then National, then State) and newest added first within each level.

#### 7. Uploads
- Athlete Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Athlete Photo Alt Text.

#### 8. Checks when saving
- All required text, photo, alt text, and list choices must be filled in.
- Choosing anything outside the allowed tiers, age groups, or medal types fails with "Select a valid option from the list."

#### 9. Hide/Show and Delete
New achievements start shown and update the website's medal counts automatically (?). Delete asks "Delete achievement for [Athlete Name]? This cannot be undone." Nothing else is linked to an achievement. If no medalists match, visitors see "No medalists match these filters" with a "Show All Medalists" button.

#### 10. Permissions
achievements.view, achievements.create, achievements.edit, achievements.hide, achievements.delete.

---

### Sheet 15: Members (members)

#### 1. Name and word
Members, members.

#### 2. What the visitor sees
The Association Leadership Tree (built automatically from each person's Reports To field) and the Members Directory with role filter buttons on the Members page, plus the Leadership Tree preview on the Home page.

![Members](screenshots/members.png)

#### 3. Type
Many.

#### 4. Fields
- Full Name: short text, required, max 80 characters. Example: "Debashis Mohanty".
- Role Category: pick from another list (Executive Board, Head Coaches, Referees & Judges), required. Example: "Executive Board".
- Official Title / Designation: short text, required, max 80 characters. Example: "General Secretary".
- Reports To (For Hierarchy Tree): pick from another list (Members list — leave blank for top executive head), optional. Example: "Debashis Mohanty".
- Assigned Dojo: pick from another list (Dojos list), optional. Example: "Kalinga Nagar Dojo".
- Short Bio / Credentials: long text, required, max 250 characters. Example: "NIS Certified Coach & National Judge · District Head".
- Profile Photo: image, required, 1 image. Example: portrait of Debashis Mohanty.
- Profile Photo Alt Text: short text, required, max 150 characters. Example: "Debashis Mohanty, General Secretary".
- Is Certified Coach (?): yes or no, optional (? — confirm whether kept or counted from Role Category). Example: Yes.

#### 5. The list screen
Columns: Full Name, Role Category, Official Title, Assigned Dojo, and Shown or Hidden. Search by Full Name or Official Title. Filter by Role Category and Assigned Dojo. 20 items on one page.

#### 6. Order
Top executive head first, followed by department leads and remaining directory members.

#### 7. Uploads
- Profile Photo: stored on Cloudinary. Allowed file types: JPG, PNG, WebP. Maximum file size: 5 MB (1 image). Requires Profile Photo Alt Text.

#### 8. Checks when saving
- Required fields cannot be blank.
- A member cannot select themselves under Reports To; doing so refuses saving and shows "A member cannot report to themselves."
- Any Reporting loop (such as A reporting to B and B reporting back to A) is blocked with "Hierarchy loop detected: Reports To cannot form a cycle."
- Only one Executive Board head can have Reports To empty so the Leadership Tree keeps a single top executive root.

#### 9. Hide/Show and Delete
New members start shown right away. If the member is currently listed as Head Coach of a dojo, Delete is blocked with "This person is Head Coach of [Dojo Name]. Pick a new Head Coach first." Otherwise Delete asks "Delete member '[Full Name]'? Any subordinate members reporting to them will be unlinked." and clears Reports To on subordinate members cleanly. If empty, the directory shows no cards.

#### 10. Permissions
members.view, members.create, members.edit, members.hide, members.delete.

---

### Sheet 16: Sponsors / Supported By (sponsors)

#### 1. Name and word
Sponsors / Supported By, sponsors.

#### 2. What the visitor sees
The Supported By logos slider shown on both the Home page and the Members page whenever the global strip setting is turned on by the Platform Admin.

![Sponsors and Supported By](screenshots/sponsors.png)

#### 3. Type
Many.

#### 4. Fields
- Organization Name: short text, required, max 80 characters. Example: "Odisha State Wushu".
- Organization Logo: image, required, 1 image. Example: approved association emblem file.
- Organization Logo Alt Text: short text, required, max 120 characters. Example: "Odisha State Wushu Association official emblem".

#### 5. The list screen
Columns: Logo thumbnail, Organization Name, and Shown or Hidden. Search by Organization Name. No filters needed. 20 items on one page.

#### 6. Order
Ordered in the order added (oldest first across the horizontal slider).

#### 7. Uploads
- Organization Logo: stored on Cloudinary. Allowed file types: PNG, SVG, WebP, JPG. Maximum file size: 2 MB (1 image). Requires Organization Logo Alt Text. Protected third-party logos (such as Olympic symbols) must never be uploaded without written permission.

#### 8. Checks when saving
- Organization Name, Organization Logo, and Organization Logo Alt Text cannot be empty.

#### 9. Hide/Show and Delete
New sponsors start shown, provided the Platform Admin's global Supported By strip toggle is turned on. Delete asks "Delete sponsor '[Organization Name]'? This cannot be undone." Nothing else is linked to a sponsor. If all sponsors are hidden or deleted, the entire strip stays hidden from visitors.

#### 10. Permissions
sponsors.view, sponsors.create, sponsors.edit, sponsors.hide, sponsors.delete.

---

### Sheet 17: FAQs (faqs)

#### 1. Name and word
FAQs, faqs.

#### 2. What the visitor sees
The searchable and topic-filterable FAQs page where each question clicks open to reveal its answer, plus the FAQ preview accordion on the Home page.

![FAQs](screenshots/faqs.png)

#### 3. Type
Many.

#### 4. Fields
- Topic: pick from another list (Admissions, Training & Gear, Competitions, Safety & Rules), required. Example: "Admissions".
- Question: short text, required, max 150 characters. Example: "What age groups can join Wushu training in Keonjhar?"
- Answer: long text, required, max 1000 characters. Example: "Sub-junior athletes can start from age 6, with structured Junior (12–17) and Senior (18+) batches across both Taolu forms and Sanda sparring."
- Open by Default: yes or no, optional. Example: Yes.
- Display Order: number, optional, minimum 1. Example: 1.

#### 5. The list screen
Columns: Question, Topic, Open by Default (Yes / No), and Shown or Hidden. Search by Question or Answer text. Filter by Topic. 20 items on one page.

#### 6. Order
Ordered by topic and creation order, with any "Open by Default" question expanded first.

#### 7. Uploads
None.

#### 8. Checks when saving
- Topic, Question, and Answer cannot be empty.
- A Question over 150 characters shows "Question cannot exceed 150 characters", and an Answer over 1000 characters shows "Answer cannot exceed 1000 characters".

#### 9. Hide/Show and Delete
A new FAQ starts shown right away because a question and its answer are ready as soon as typed. Delete asks "Delete this FAQ? This cannot be undone." Nothing is linked to an FAQ. If no questions match or the list is empty, visitors see "No matching questions found" with a "Show All FAQs" button.

#### 10. Permissions
faqs.view, faqs.create, faqs.edit, faqs.hide, faqs.delete.

---

### Sheet 18: Contact Details (contact)

#### 1. Name and word
Contact Details, contact.

#### 2. What the visitor sees
The District Headquarters card (including the interactive mini-map and "View Map" popup with a link to Google Maps) on both the Contact page and the Contact section of the Home page. The Footer reads Office Address, Official Email, and Official Phone directly from here and keeps no separate copy.

![Contact Details](screenshots/contact.png)

#### 3. Type
One.

#### 4. Fields
- Office Title: short text, required, max 80 characters. Example: "District Headquarters".
- Office Address: long text, required, max 250 characters. Example: "Keonjhar Indoor Stadium, Mining Road, Keonjhar, Odisha 758001".
- Official Email: short text, required, max 120 characters. Example: "contact@keonjharwushu.org".
- Official Phone: short text, required, max 20 characters. Example: "+91 6766 254 810".
- Office Hours: short text, required, max 80 characters. Example: "Mon–Sat · 06:00–10:00 & 16:30–19:30".
- Map Pin Label: short text, optional, max 50 characters. Example: "Mining Road · Keonjhar".

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- Office Title, Office Address, Official Email, Official Phone, and Office Hours cannot be blank.
- An invalid Official Email refuses saving and shows "Enter a valid email address."

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
contact.view, contact.edit.

---

## Part C. Messages from visitors

The website has **one visitor inquiry form**, shown on the **Contact page** and inside the **Contact section of the Home page**. Both places share the exact same form and send messages to the same inbox.

### 1. Form fields and limits (fixed in code)
The form questions and topic dropdown list stay fixed in code so they are always clear and consistent:

- Full Name: short text, required, 2 to 80 characters.
- Email Address: email address, required, max 120 characters.
- Phone Number: phone number, optional, max 15 characters (10-digit Indian mobile number).
- Select Inquiry Topic: fixed choice list, required (Get Your Dojo Featured, Dojo Admission & Introductory Session, District Championship & Sanda Camp, Coaching & Officiating Certification, Sponsorship & School Outreach, General Inquiry).
- Your Inquiry: long text, required, 10 to 1000 characters.
- Consent Checkbox (?): tick box, required ("I agree to be contacted by Keonjhar District Wushu Association regarding my inquiry." — ? confirm whether this tick and timestamp should also be saved with each message).
- Submitted Date and Time: saved automatically by the server when the visitor submits (never typed or changed).

### 2. What the visitor sees after pressing Send, and if sending fails
- **When saved by the server:** The form clears its inputs and shows "Thank you! Your inquiry has been recorded by KDWA."
- **When fields are missing or invalid:** Clear error text appears under each problem box without erasing what the visitor typed.
- **When sending fails or hits spam limits:** An error message appears (for example, "Unable to send inquiry right now." or "Too many inquiries submitted. Please try again later.") and keeps the visitor's typed text intact.
- **If the server is offline / demo mode:** It never pretends the message was saved; it displays "Demo mode: this message is not sent anywhere yet."

### 3. Stopping spam
To stop one person from sending 100 messages in a minute, the server re-checks every field and limits repeated submissions from the same internet address (for example, 5 messages per 15 minutes ? — confirm exact limit in Part G).

### 4. Inbox screen (Contact Messages, word: messages)
- **Columns shown:** Visitor Name, Inquiry Topic, Email Address, Phone Number (or "—"), and Submitted Date and Time (newest first).
- **Reading and deleting:** Clicking a message opens all submitted contact details and the full Message Body as read-only text. Admins can never edit what a visitor wrote, and there are no Status or Notes boxes. Clicking Delete asks "Delete message from [Visitor Name]? This cannot be undone." before deleting.
- **Permissions:** messages.view and messages.delete only (never create, edit, or hide).

---

## Part D. Platform admin

### 1. Admin accounts
- **First Platform Admin account:** Created once directly on the server when setting up the site. There is no public sign-up page.
- **Creating an admin account:** From the Users screen in the admin panel, an admin with users.create fills in Full Name, Email, Assigned Role, and an initial temporary password (shared securely with the new admin outside the website).
- **Editing, turning off, deleting, and password resets:**
  - Authorized admins with users.edit can edit lower-privilege non-Platform-Admin users' name, email, and assigned roles (never themselves, never anyone holding permissions they do not hold, and never Platform Admin).
  - Turning a user off (users.hide) disables their login right away without deleting their record.
  - Unused non-Platform-Admin accounts can be deleted (users.delete) after a confirmation prompt, subject to the same hierarchy rule.
  - When a managed user forgets their password, an authorized manager (with users.edit) or the Platform Admin can issue a temporary password using the Reset Password button on that managed user's row. If the Platform Admin forgets their password, recovery runs through the dedicated server-side Platform Admin recovery process using the server-only recovery key.

### 2. Site settings (Settings, word: settings — Platform Admin only)
Only the Platform Admin can see or change these global settings:

| Setting | What it is | What it changes on the visitor website |
|---|---|---|
| Show Supported By / Sponsors Strip | Yes / No switch | Turns the entire Supported By logos strip on or off across the Home page and Members page |
| Sponsors Strip Heading | Short text | Changes the heading text above the Supported By strip (default: "Supported By:") |
| Home Card Counts | 4 numbers | Controls how many items appear in Home previews (Latest News, Upcoming Events, Video Highlights, FAQs Preview) |

### 3. What only the Platform Admin can do
- Marked by a separate server-controlled Platform Admin flag on the account (never a custom role name that admins can create or pick).
- Holds every permission across the entire admin panel automatically.
- Only person who can open and edit Site Settings (settings) and perform Platform Admin server recovery.
- Only person whose account is fully protected: nobody else can edit, turn off, delete, or reset the password of the Platform Admin account.

---

## Part E. Users, roles and permissions

User and role administration uses the two standard words **users** and **roles**.

### 1. Roles list screen
Shows every role in a table with:
- Role Name (for example, Association Admin, News Writer, Media Volunteer)
- Short Description
- People Count (how many user accounts currently have that role)
- Edit and Delete actions

### 2. Create or edit a role screen (with permission tick boxes)
- Fields: Role Name (short text, required, max 60 characters) and Short Description (short text, optional, max 200 characters).
- Permission tick boxes: every screen from Part A appears as a row with checkboxes only for the actions that screen supports (Site Settings stays locked to the Platform Admin and cannot be picked here):

| Screen (Word) | view | create | edit | hide | delete |
|---|---|---|---|---|---|
| Branding (branding) | ☐ | — | ☐ | — | — |
| Navbar (navbar) | ☐ | — | ☐ | — | — |
| Footer (footer) | ☐ | — | ☐ | — | — |
| Hero Banner (hero) | ☐ | — | ☐ | — | — |
| Active Athletes Counter (athletes) ? | ☐ | — | ☐ | — | — |
| About Page — About Wushu & KDWA (about) | ☐ | — | ☐ | — | — |
| Testimonials (testimonials) | ☐ | ☐ | ☐ | ☐ | ☐ |
| News & Live Updates (news) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Events (events) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Dojos (dojos) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gallery Albums (gallery) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gallery Photos (photos) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gallery Videos (videos) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Achievements (achievements) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Members (members) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sponsors / Supported By (sponsors) | ☐ | ☐ | ☐ | ☐ | ☐ |
| FAQs (faqs) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Contact Details (contact) | ☐ | — | ☐ | — | — |
| Contact Messages (messages) | ☐ | — | — | — | ☐ |
| Users (users) ? | ☐ | ☐ | ☐ | ☐ | ☐ |
| Roles (roles) ? | ☐ | ☐ | ☐ | — | ☐ |
| Site Settings (settings) | Platform Admin only | Platform Admin only | Platform Admin only | — | — |

### 3. Users list screen
Shows every admin panel user with: Full Name, Email, Assigned Role(s), Account Status (Active or Disabled), and action buttons (Edit, Turn On/Off, Reset Password for managed non-Platform-Admin accounts, Delete).

### 4. Create or edit a user screen
Fields: Full Name (required, max 80 characters), Email (required, unique), Initial Password (required when creating; hidden when editing because password resets use Reset Password), and Assigned Role / Permissions picker.

### 5. Turning a user off (users.hide)
For Users, Hide/Show means turning a person's account Off or On. A user turned Off cannot log in and loses access immediately, while their account record stays saved cleanly without deleting anything.

### 6. Permission words (users and roles) and actions ?
- **users** (users.view, users.create, users.edit, users.hide, users.delete ?): needed so authorized admins can see staff accounts, add helpers (?), update their details or roles, suspend leaving staff safely without deleting history (users.hide), and remove unused accounts (?).
- **roles** (roles.view, roles.create, roles.edit, roles.delete ?): needed to view roles, create new custom roles, update permission checkboxes, and remove old unused roles. Roles do not need roles.hide because roles are either in use or deleted, never shown/hidden on the visitor site.

### 7. Safety limits
1. **Protecting the Platform Admin account and server-only flag:** Platform Admin is a separate server-controlled account flag, never a custom role anyone can create or pick. Edit, Turn Off, Reset Password, and Delete controls for the Platform Admin account never appear for other users, and the server blocks any request from a non-Platform-Admin trying to change, disable, delete, or reset the Platform Admin account or create a Platform Admin role.
2. **Blocking self-editing and tampering with stronger users:** A user can never change their own roles/permissions, disable their own account, or delete/reset themselves from the Users screen, and cannot edit, reset, disable, or delete any account that holds permissions they do not personally hold.
3. **Hiding menus plus blocking direct web addresses:**
   - The left menu hides every screen a person does not have .view for, and hides any button (Create, Edit, Hide/Show, Delete) they do not have permission to press.
   - If someone types a restricted admin web address straight into the browser or sends a direct request to the server, the page shows Access Denied and the server rejects the request because permissions are checked again on every server call.
4. **No giving away extra powers:** Nobody can assign a role or user permissions that they do not have themselves.

---

## Part F. My account

- **Login:** Email Address and Password fields. The server limits login requests to 10 attempts per 15 minutes per internet address (so one caller cannot brute-force passwords without locking out valid admins by email). The server checks the password before checking whether an account is disabled and shows a general "Invalid email or password" error when credentials fail so nobody can discover valid emails.
- **Logout and expiry:** Pressing Sign Out logs the user out right away and clears their session. If they forget to log out, their login expires automatically after 8 hours, sending them back to the login screen. Disabled accounts are blocked immediately on the next API request because every request checks the account's active status.
- **Change my own password:** Every logged-in user can open Change Password from their account header and enter Current Password, New Password (minimum 8 characters), and Confirm New Password.
- **Forgot password:** Managed staff contact an authorized admin (with users.edit) or the Platform Admin to issue a temporary password via Reset Password. The Platform Admin recovers access through the server-side Platform Admin recovery endpoint using the environment-configured recovery key.
- **After login:** Each person sees only the screens in the menu where they have .view, and inside each screen they see only the buttons for actions their role allows.

---

## Part G. Questions

### Answers to Section 8 Questions

1. **Can an admin create another admin, or can only the platform admin do that? Why?**  
   Any authorized account holding users.create can create helper accounts, but only up to the permissions they already hold ("nobody can give a permission they don't have"), and nobody can ever create or assign the Platform Admin flag from the dashboard. Keeping Platform Admin server-assigned and enforcing the subset permission rule prevents accidental admin sprawl while letting senior admins onboard helpers within their own scope.

2. **Can a person give a role a permission they don't have themselves? What could go wrong if they can?**  
   No. A user must never be allowed to grant a permission they do not already hold. If they could, someone with only roles.edit could create a new role with users.create or messages.delete, give that role to themselves, and gain full control they were never meant to have.

3. **An admin deletes a role while 3 people still have it. What should happen to those 3 people?**  
   Block deleting the role and show a clear message like "Cannot delete this role because 3 users still have it — reassign them first." That way those 3 people never suddenly lose all access by mistake, and the admin moves them cleanly to another role before deleting the old one.

4. **Your association wants a media volunteer who only adds and changes photos. Write the exact permissions their role gets, using the words from your Part A.**  
   Give their role: gallery.view, photos.view, photos.create, and photos.edit. They need gallery.view so they can pick which album a photo goes into, while leaving out photos.hide, photos.delete, videos.*, and gallery edit/delete keeps them strictly limited to adding and editing photos.

5. **Should the admin panel keep a list of who changed what, and when? Yes or no, and why?** *(Not added to Parts A–F yet; for team decision.)*  
   Yes. With several coaches and officials updating news, events, and medalists, a simple read-only activity log (who added, edited, hid, or deleted an item and when) makes it easy to trace accidental edits or deleted schedules without adding an approval step.

---

### Everything marked "?" for our team meeting

| # | Where in document | Question marked ? |
|---|---|---|
| 1 | Part A & Part B — Sheet 5 (athletes) | Should Active Athletes Count stay typed manually by an admin, or be counted automatically from a future athlete list? |
| 2 | Part A Mapping Note & Sheet 15 (members) | Should Certified Coaches in the Home counters strip count using a "Is Certified Coach" tick box or automatically from members with Role Category "Head Coaches"? |
| 3 | Part A Mapping Note & Sheet 14 (achievements) | Should medal counters count 1 per achievement entry or count individual medals, and should the Home medal counter include International medals or only State + National? |
| 4 | Part B — Sheet 9 (events) & Sheet 10 (dojos) | Should Start Time and End Time be saved as 24-hour text times (like "08:00") or as a time/date value? |
| 5 | Part A, Part B — Sheet 13 (videos) & Part G | How should videos be stored (YouTube links vs uploaded video files), should Video Link be required, and should Duration be typed or read automatically? |
| 6 | Part B — Sheet 8 (news) | Should News keep the "Where to Show" choice (Live Update + News Page, Live Update Only, News Page Only), or should Home always show the latest visible news automatically? |
| 7 | Part B — Sheet 10 (dojos) | Should map pin positions on the Home Keonjhar map stay fixed in code per town, or be editable when an admin adds a new dojo? |
| 8 | Part A Mapping Note (videos) | Should Video Highlights on the Home page always show the newest visible videos automatically, or let the admin pick specific highlighted videos? |
| 9 | Part A Mapping Note (Wrapper headings) | Should static section headings like "Quick Links", "Contact Office", "Supported By:", and "Association Leadership Tree" stay fixed in code or become editable? |
| 10 | Part C (messages) | What exact spam limit should apply to the visitor Contact form (for example, 5 messages per 15 minutes per visitor)? |
| 11 | Part D, Part E (users, roles) & Part F | What exact actions apply to users and roles (who can create/delete accounts or delete roles), how should new admins get their first password (temporary password vs email link), and what exact password length and wrong-password lockout rules should we use? |
| 12 | Part E (roles) | Which default permissions should come pre-selected when setting up a standard Association Admin role? |
| 13 | Part C (messages) | Should the Contact form consent checkbox ("I agree to be contacted by Keonjhar District Wushu Association regarding my inquiry.") only check before sending, or also be saved as a tick/timestamp with each message? |

---

## Part H. Version 0.2 Acceptance Criteria — Dedicated About Page and Shared Configuration

All Version 0.2 requirements for the dedicated public About page and Admin Panel navigation must satisfy these verifiable acceptance criteria:

1. **Dedicated Admin Navigation Without Duplication:**
   - Logged-in administrators with the about.view permission see a dedicated **About Page** entry directly in the primary left Admin navigation sidebar (while Platform Admins and permitted editors can still reach About Association and About Wushu without hunting through unrelated general settings).
   - Opening the About Page admin view loads and saves directly against the existing single SiteConfig document (aboutWushu and aboutAssociation) without creating duplicate database fields, duplicate API routes, or duplicate permission codes.
   - Administrators without about.view do not see the About Page navigation item, and server endpoints reject unauthorized reads with 403 and unauthorized writes with 403.

2. **Bidirectional Shared Field Synchronization (Home Page and Dedicated About Page):**
   - Updating any shared **About Wushu** field (Wushu Section Heading, Simple Explanation) and saving must immediately reflect on **both** the Home page About Wushu section and the dedicated About page About Wushu header.
   - Updating any shared **About Association** field (Established Tag, Association Section Heading, Association Intro, Association Side Photo, Association Side Photo Alt Text, Photo Caption Title, Photo Caption) and saving must immediately reflect on **both** the Home page About Association section and the dedicated About page Association hero.
   - No duplicate entry exists in the CMS for those shared fields; editing once updates both visitor surfaces.

3. **Scoped Page-Only Field Isolation:**
   - Updating Home-only fields (Wushu Side Photo and Alt Text, Style 1 & Style 2 titles/explanations, Purpose / Vision / Mission accordions) updates the Home page About section without altering the dedicated About page cards or links.
   - Updating About-page-only fields (Breadcrumb Title & Subtitle, Hero Primary/Secondary Button Labels, Association Content Blocks, About Wushu Content Blocks, Affiliated Organizations Section Heading & Subtitle, Affiliated Organization Links) updates only the dedicated About page without changing Home page layout or text.

4. **Ordering, Validation, Security & Routing Controls:**
   - Administrators can add, edit, reorder (Move Up / Move Down), and remove blocks in both 4-card lists and links in Affiliated Organization Links; the public About page renders cards and links in the exact saved order.
   - Saving an Affiliated Organization Link with a non-HTTP(S) scheme (such as javascript: or data:) or a blank title/name fails validation (HTTP 400) with a clear error message.
   - Hero action button labels on the About page update from CMS settings, while their route targets (Dojos page and Contact page) stay system-controlled so arbitrary or unsafe paths cannot be injected.

5. **Preservation of Existing Content & Backward Compatibility:**
   - Running database initialization or migrating an older SiteConfig record preserves all 8 existing About content blocks (4 Association + 4 Wushu) and 4 affiliated organization links without inventing content or overwriting previously saved administrator edits.
   - If an administrator intentionally empties an array list (such as removing all Affiliated Organization Links), the empty array is preserved rather than being silently repopulated with default links on reload.
   - When offline or when the API is unavailable, the visitor About page and Home About sections continue falling back cleanly to the baseline static data without layout regression.

