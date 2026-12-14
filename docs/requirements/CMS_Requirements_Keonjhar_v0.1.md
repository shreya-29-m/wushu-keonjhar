# CMS Requirements Document — Keonjhar District Wushu Association

**Name:** Shreya  
**District:** Keonjhar  
**Association:** Keonjhar District Wushu Association (KDWA)  
**Date:** December 14, 2026  
**Version:** Version 0.1

---

## Table of Contents

- [Part A. Admin panel map](#part-a-admin-panel-map)
- [Part B. Page sheets](#part-b-page-sheets)
- [Part C. Messages from visitors](#part-c-messages-from-visitors)
- [Part D. Platform admin](#part-d-platform-admin)
- [Part E. Users, roles and permissions](#part-e-users-roles-and-permissions)
- [Part F. My account](#part-f-my-account)
- [Part G. Questions](#part-g-questions)

---

## Part A. Admin panel map

Every item in the left sidebar menu of the admin panel opens one screen listed below.

| Admin screen | Changes which visitor page | Type | Word |
|---|---|---|---|
| Branding | Header association logo text & Footer heading (All pages) | One | branding |
| Navbar | Header Desktop menu, More dropdown, Mobile drawer & Footer Quick Links (All pages) | Navbar | navbar |
| Footer | Footer brand intro & copyright line (All pages) | One | footer |
| Hero Banner | Home page (/, #home top banner) | One | hero |
| Active Athletes Counter | Home page (/, #hero-stats-strip Active Athletes counter) ? | One | athletes |
| About Wushu & KDWA | Home page (/, #about Part 1 & Part 2) | One | about |
| Testimonials | Home page (/, #about Testimonials carousel) | Many | testimonials |
| News & Live Updates | News page (/news), Announcements ticker (#announcement-ticker), Home Latest News (#news) | Many | news |
| Events | Events page (/events), Home Upcoming Events & Interactive Calendar (#events) | Many | events |
| Dojos | Dojos page (/dojos), Home Dojo Filter, Interactive Map & Preview Carousel (#dojos) | Many | dojos |
| Gallery Albums | Gallery page (/gallery Albums Strip & Album Viewer Modal), Home preview (#gallery) | Many | gallery |
| Gallery Photos | Gallery page (/gallery Photos Grid & Album Viewer Modal) | Many | photos |
| Gallery Videos | Gallery page (/gallery Videos Grid & Album Viewer Modal), Home Video Highlights (#video-highlights) ? | Many | videos |
| Achievements | Achievements page (/achievements), Home Championship Medalists (#achievements) | Many | achievements |
| Members | Members page (/members Directory & Leadership Tree), Home Leadership Tree (#members) | Many | members |
| Sponsors / Supported By | Home (#sponsors-section) & Members (#sponsors-section) Supported By strip | Many | sponsors |
| FAQs | FAQs page (/faqs), Home FAQs Preview (#faqs) | Many | faqs |
| Contact Details | Contact page (/contact), Home Contact Section (#contact), Footer contact details (shared) | One | contact |
| Contact Messages | Contact Inquiry Form (/contact & /#contact) | Sent by visitors | messages |
| Site Settings | Global look, association logo, Sponsors strip toggle & Home card counts | Settings | settings |
| Users | Admin panel only (Not on the visitor website) ? | Account | users |
| Roles | Admin panel only (Not on the visitor website) ? | Account | roles |
| My Account | Admin panel only — Login, Logout & Own Password (Not on the visitor website) | Account | — *(self-service)* |

### Mapping Note: Home Previews, Auto-Calculated Values & Fixed-in-Code Elements

This mapping accounts for 100% of the visitor-facing frontend inventory:

- **Home Previews (no separate CMS screen or permission):**
  - Latest News (#news) pulls from news.
  - Dojo Filter, District Map & Preview Carousel (#dojos / #gallery) pulls from dojos and gallery.
  - Interactive Event Calendar & Upcoming Schedule (#events) derives calendar dates and event cards from events.
  - Video Highlights Grid & Modal (#video-highlights) pulls from videos.
  - Championship Medalists Carousel (#achievements) pulls from achievements.
  - Association Leadership Tree (#members) is built automatically from members (Reports To).
  - FAQs Preview Accordion (#faqs) pulls from faqs.
- **Auto-Calculated Counters (never typed manually by an admin):**
  - Certified Coaches and Affiliated Dojos in Hero Stats Strip derive from members ? and dojos.
  - State & Natl. Medals / Milestone totals derive from achievements ?.
  - Photos per Album and Videos per Album badges in Gallery derive from photos and videos.
- **Fixed in Code (and reason):**
  - **Routes, URLs & Navigation Structure:** Page routes (/, /news, /events, /dojos, /gallery, /achievements, /members, /faqs, /contact) and Desktop Navbar single-row order are fixed in React Router (App.jsx) and navigationData.js so layout and deep links cannot break. Admins only rename visible menu labels (navbar).
  - **Subpage Breadcrumbs & Quick-Jump Chrome:** Breadcrumb bars (Home / News, etc.), search placeholders, filter UI chrome (All Dates, All Events, All Ages), FAQs bottom "Still have questions? Contact Us" CTA, and quick-jump buttons are fixed UI navigation aids.
  - **Visitor Contact Form Questions & Topic Dropdown Options:** Field prompts and inquiry topics (Get Your Dojo Featured, Dojo Admission & Introductory Session, District Championship & Sanda Camp, Coaching & Officiating Certification, Sponsorship & School Outreach, General Inquiry) stay fixed in code so public validation and inbox categorization remain consistent.
  - **Utility & Error Chrome:** Light/Dark theme toggle button, Share button & fallback toast ("Page link ready to share"), Announcements ticker "Announcements" badge & Play/Pause button, Suspense "Loading page..." fallback, Dojo district map SVG vector outline (pins ?), and 404 Not Found recovery page stay fixed in code because they are application UX controls, not association content.
  - **Wrapper Headings:** Static section headings ("Quick Links", "Contact Office", "Supported By:", "Association Leadership Tree") and inline fallback logo SVG remain fixed in code unless expanded in Part G ?.

---

## Part B. Page sheets

---

### Sheet 1: Branding (branding)

#### 1. Name and word
Branding, branding.

#### 2. What the visitor sees
Top-left association identity text in the sticky Header on every page and the association full name in column 1 of the global Footer. *(The Association Logo image is controlled exclusively in Platform Admin Site Settings, Part D.)*

![Branding](screenshots/branding.png)

#### 3. Type
One.

#### 4. Fields
- **Association Short Name:** short text, required, max 40 characters. Example: Keonjhar Wushu.
- **Association Subtitle:** short text, required, max 50 characters. Example: District Association.
- **Association Full Name:** short text, required, max 100 characters. Example: Keonjhar District Wushu Association.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None. *(Association Logo upload is Platform Admin-only under Settings.)*

#### 8. Checks when saving
- None of the three name fields may be blank.
- Exceeding max length rejects save with "Must be 40 characters or fewer" / "50 characters or fewer" / "100 characters or fewer".

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
branding.view, branding.edit.

---

### Sheet 2: Navbar (navbar)

#### 1. Name and word
Navbar, navbar.

#### 2. What the visitor sees
Single-row desktop navigation links and "More" dropdown in the sticky Header, repeated in the Mobile navigation drawer and Footer Quick Links column across every page. Routes and order remain fixed in code; admins can only rename menu labels.

![Navbar](screenshots/navbar.png)

#### 3. Type
Navbar.

#### 4. Fields
- **Home Label:** short text, required, max 24 characters. Example: Home.
- **About Label:** short text, required, max 24 characters. Example: About.
- **News Label:** short text, required, max 24 characters. Example: News.
- **Events Label:** short text, required, max 24 characters. Example: Events.
- **Gallery Label:** short text, required, max 24 characters. Example: Gallery.
- **Dojos Label:** short text, required, max 24 characters. Example: Dojos.
- **Members Label:** short text, required, max 24 characters. Example: Members.
- **Achievements Label (More menu & Footer):** short text, required, max 24 characters. Example: Achievements.
- **FAQs Label (More menu):** short text, required, max 24 characters. Example: FAQs.
- **Contact Label (More menu):** short text, required, max 24 characters. Example: Contact.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- No label may be blank or whitespace-only.
- Labels longer than 24 characters show "Menu label cannot exceed 24 characters" to preserve the single-row desktop header.

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
navbar.view, navbar.edit.

---

### Sheet 3: Footer (footer)

#### 1. Name and word
Footer, footer.

#### 2. What the visitor sees
Three-column bottom footer rendered on every visitor page displaying the association short intro and bottom copyright line. *(Office Address, Official Email, and Official Phone are read automatically from Contact Details, Sheet 18, and Quick Links reads from Navbar, Sheet 2 — zero duplicate fields here.)*

![Footer](screenshots/footer.png)

#### 3. Type
One.

#### 4. Fields
- **Short Intro:** long text, required, max 240 characters. Example: Dedicated to grassroots martial arts development, certified coaching, and fair play across Keonjhar District.
- **Copyright Line:** short text, required, max 160 characters. Example: © 2026 Keonjhar District Wushu Association. Affiliated to Odisha State Wushu Association.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- Short Intro and Copyright Line cannot be empty.
- Exceeding character limits shows "Short Intro max 240 characters" or "Copyright Line max 160 characters".

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
footer.view, footer.edit.

---

### Sheet 4: Hero Banner (hero)

#### 1. Name and word
Hero Banner, hero.

#### 2. What the visitor sees
The top full-width banner at / (#home) showing the background photograph, main headline, short intro paragraph, and two primary call-to-action buttons (Explore Events and Explore Dojos).

![Hero Banner](screenshots/hero.png)

#### 3. Type
One.

#### 4. Fields
- **Main Headline:** short text, required, max 100 characters. Example: Discipline, Heritage & Martial Excellence.
- **Short Intro:** long text, required, max 280 characters. Example: Nurturing champions across Keonjhar District through traditional Taolu forms and competitive Sanda sparring. Affiliated with the Odisha State Wushu Association since 2008.
- **Background Photo:** image, required, max 1 image. Example: KDWA Taolu group demonstration backdrop.
- **Background Photo Alt Text:** short text, required, max 150 characters. Example: Keonjhar Wushu athletes performing synchronized Taolu forms.
- **First Button Text:** short text, required, max 30 characters. Example: Explore Events.
- **First Button Destination:** pick from another list (Events Page, Dojos Page, News Page, Contact Section), required. Example: Events Page.
- **Second Button Text:** short text, required, max 30 characters. Example: Explore Dojos.
- **Second Button Destination:** pick from another list (Dojos Page, Events Page, News Page, Contact Section), required. Example: Dojos Page.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
- **Background Photo:** stored on Cloudinary (delivered as optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max upload size: 5 MB (target display <= 150 KB, max width 1600 px). Count: 1 image. Requires descriptive alt text (Background Photo Alt Text).

#### 8. Checks when saving
- All required text fields, Background Photo, and Alt Text must be present.
- Unsupported button destination or over-limit headline/intro is rejected with a clear field error (e.g., "Main Headline cannot exceed 100 characters").

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
hero.view, hero.edit.

---

### Sheet 5: Active Athletes Counter (athletes) ?

#### 1. Name and word
Active Athletes Counter, athletes. *(Open decision marked ?: whether this count stays manual or is derived from an athlete roster.)*

#### 2. What the visitor sees
The first counter box (480+ ACTIVE ATHLETES) inside the 4-card stats strip at the bottom of the Home hero section (#hero-stats-strip). *(The other three counters — Certified Coaches ?, Affiliated Dojos, and Medals ? — are computed automatically from Members, Dojos, and Achievements and are not editable here.)*

![Active Athletes Counter](screenshots/athletes.png)

#### 3. Type
One.

#### 4. Fields
- **Active Athletes Count (?):** number, required, 0 to 99999. Example: 480.
- **Show "+" Sign Next to Number:** yes or no, optional. Example: Yes (displays 480+).
- **Counter Label:** short text, required, max 30 characters. Example: Active Athletes.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None.

#### 8. Checks when saving
- Active Athletes Count must be a non-negative integer (0 to 99999); negative or non-numeric values show "Enter a valid whole number between 0 and 99999".
- Counter Label cannot be blank.

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
athletes.view, athletes.edit *(if kept manual; see Part G ?)*.

---

### Sheet 6: About Wushu & KDWA (about)

#### 1. Name and word
About Wushu & KDWA, about.

#### 2. What the visitor sees
The two-part #about section on the Home page: Part 1 explains Wushu with a side photo and Taolu/Sanda style cards; Part 2 presents KDWA heritage tag, intro, Purpose/Vision/Mission accordions, and a captioned dojo photo.

![About Wushu and KDWA](screenshots/about.png)

#### 3. Type
One.

#### 4. Fields
*Part 1 — About Wushu:*
- **Wushu Section Heading:** short text, required, max 80 characters. Example: About Wushu.
- **Simple Explanation:** long text, required, max 500 characters. Example: Wushu is a modern, globally recognized Chinese martial art and fitness sport...
- **Wushu Side Photo:** image, required, max 1 image. Example: Traditional Wushu weapons rack.
- **Wushu Side Photo Alt Text:** short text, required, max 150 characters. Example: Traditional Wushu practice weapons and beginner training equipment.
- **Style 1 Title:** short text, required, max 60 characters. Example: 1. Forms & Movement (Taolu).
- **Style 1 Explanation:** long text, required, max 250 characters. Example: Graceful, athletic routines—similar to martial gymnastics—that improve posture and coordination.
- **Style 2 Title:** short text, required, max 60 characters. Example: 2. Padded Sparring (Sanda).
- **Style 2 Explanation:** long text, required, max 250 characters. Example: Point-based friendly sparring with full protective gear that teaches reflexes and self-defense.

*Part 2 — About Keonjhar District Wushu:*
- **Established Tag:** short text, required, max 60 characters. Example: Est. 2008 · Keonjhar, Odisha.
- **Association Section Heading:** short text, required, max 80 characters. Example: About Keonjhar District Wushu.
- **Association Intro:** long text, required, max 500 characters. Example: Affiliated with the Odisha State Wushu Association, we are the official district body advancing Taolu and Sanda across Keonjhar.
- **Association Side Photo:** image, required, max 1 image. Example: Kalinga Nagar Central Dojo interior.
- **Association Side Photo Alt Text:** short text, required, max 150 characters. Example: Athletes practicing synchronized Wushu Taolu stances inside Kalinga Nagar Central Dojo.
- **Photo Caption Title:** short text, optional, max 60 characters. Example: Taolu & Sanda Excellence.
- **Photo Caption:** short text, optional, max 120 characters. Example: Keonjhar Central Dojo.
- **Purpose:** long text, required, max 400 characters. Example: Deliver structured, safe, and accessible martial arts training to youth across every block of Keonjhar District.
- **Vision:** long text, required, max 400 characters. Example: Establish Keonjhar as a premier grassroots hub shaping disciplined athletes for state, national, and international podiums.
- **Mission:** long text, required, max 400 characters. Example: Nurture talent through certified NIS coaching, IWUF-standard mats, and inclusive school outreach camps.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
- **Wushu Side Photo** & **Association Side Photo:** stored on Cloudinary (auto-optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB per image (1 image per field). Both require descriptive alt text.

#### 8. Checks when saving
- All required text, photo, and alt-text fields must be non-empty.
- Character limits enforced with clear field messages (e.g., "Purpose cannot exceed 400 characters").

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
about.view, about.edit.

---

### Sheet 7: Testimonials (testimonials)

#### 1. Name and word
Testimonials, testimonials.

#### 2. What the visitor sees
The horizontal scrollable Testimonials carousel below #about on the Home page, showing each quote, person's display name, and role label. *(No approval workflow; controlled via Hide/Show.)*

![Testimonials](screenshots/testimonials.png)

#### 3. Type
Many.

#### 4. Fields
- **Person Display Name:** short text, required, max 80 characters. Example: Smita Mahanta.
- **Role:** pick from another list (Athlete, Parent, Coach, Alumni, Others), required. Example: Parent.
- **Role Display Label:** short text, optional, max 60 characters. Example: Athlete Parent.
- **Testimonial:** long text, required, max 400 characters. Example: Training at Kalinga Nagar Dojo gave my daughter the discipline and confidence to win gold at the State Meet.
- **Display Order:** number, optional, 1 to 999. Example: 1.

#### 5. The list screen
- **Columns:** Person Display Name, Role, Testimonial snippet, Display Order, Visibility (Shown / Hidden).
- **Search:** Search by Person Display Name or quote text.
- **Filters:** Filter by Role (All, Athlete, Parent, Coach, Alumni, Others).
- **Per page:** 20 items per page.

#### 6. Order
Ordered by Display Order ascending (smallest number first); entries with equal or blank Display Order sort newest created first. Admins can change Display Order when editing.

#### 7. Uploads
None.

#### 8. Checks when saving
- Person Display Name, Role, and Testimonial cannot be blank.
- Role must be one of the 5 allowed options.
- Testimonial over 400 characters shows "Testimonial cannot exceed 400 characters".

#### 9. Hide/Show and Delete
- **Initial state:** New testimonials start **Shown** immediately after saving (no approval queue).
- **Delete confirmation:** "Delete this testimonial from [Person Display Name]? This cannot be undone."
- **Linked items:** None linked to Testimonials.
- **Empty state:** If zero visible testimonials exist, the visitor carousel shows "No testimonials available yet." or hides empty cards gracefully.

#### 10. Permissions
testimonials.view, testimonials.create, testimonials.edit, testimonials.hide, testimonials.delete.

---

### Sheet 8: News & Live Updates (news)

#### 1. Name and word
News & Live Updates, news.

#### 2. What the visitor sees
Full searchable News page (/news with Date-Wise News and top-3 Latest News Grid), plus automatically pulled Latest News preview on Home (#news) and Announcements Ticker (#announcement-ticker).

![News and Live Updates](screenshots/news.png)

#### 3. Type
Many.

#### 4. Fields
- **Headline:** short text, required, max 120 characters. Example: Winter Camp Concludes.
- **Publish Date:** date, required (YYYY-MM-DD). Example: 2026-12-04.
- **Category:** pick from another list (Facility, Training, Selection, Admissions, Announcement), required. Example: Training.
- **Where to Show (?):** pick from another list (Live Update + News Page, Live Update Only, News Page Only), required (?). Example: Live Update + News Page.
- **Short Summary:** long text, required, max 400 characters. Example: Over 140 junior athletes completed the seven-day morning intensive in Keonjhar Indoor Stadium.
- **Cover Photo:** image, required, max 1 image. Example: Athletes practicing Wushu stances at winter camp.
- **Cover Photo Alt Text:** short text, required, max 150 characters. Example: Winter Taolu conditioning camp.
- **Action Button Text:** short text, optional, max 30 characters. Example: View Photos.
- **Action Button Destination:** pick from another list (Dojos Page, Events Page, Gallery Page, Achievements Page, Contact Section), optional. Example: Gallery Page.

#### 5. The list screen
- **Columns:** Headline, Publish Date, Category, Where to Show, Visibility (Shown / Hidden).
- **Search:** Search by Headline or Short Summary.
- **Filters:** Filter by Category and Publish Month.
- **Per page:** 20 items per page.

#### 6. Order
Ordered newest Publish Date first (YYYY-MM-DD descending); ties break by newest created. Admins change effective display position by adjusting Publish Date.

#### 7. Uploads
- **Cover Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires Cover Photo Alt Text for screen readers.

#### 8. Checks when saving
- Required fields (Headline, Publish Date, Category, Short Summary, Cover Photo, Cover Photo Alt Text) cannot be empty.
- Invalid date format rejects save with "Enter a valid Publish Date (YYYY-MM-DD)".
- Action Button Text and Action Button Destination are paired: filling only one shows "Fill both Action Button Text and Destination, or leave both blank."

#### 9. Hide/Show and Delete
- **Initial state:** New news posts start **Shown** so bulletins publish immediately once saved.
- **Delete confirmation:** "Delete news item '[Headline]'? This cannot be undone."
- **Linked items:** Removes the item from /news, Home #news, and #announcement-ticker; target pages linked by the optional Action Button are unaffected.
- **Empty state:** Visitor /news page displays EmptyState "No matching news found" with a reset control.

#### 10. Permissions
news.view, news.create, news.edit, news.hide, news.delete.

---

### Sheet 9: Events (events)

#### 1. Name and word
Events, events.

#### 2. What the visitor sees
Searchable and filterable Upcoming Events & Camps list at /events, plus automatically pulled Upcoming Schedule Carousel and Interactive Event Calendar on Home (#events). *(Calendar entries derive automatically from Start Date/End Date — no separate calendar screen.)*

![Events](screenshots/events.png)

#### 3. Type
Many.

#### 4. Fields
- **Event Title:** short text, required, max 120 characters. Example: 17th Keonjhar District Championship.
- **Event Type:** pick from another list (Championship, Training Camp, Showcase), required. Example: Championship.
- **Age Category:** pick from another list (Sub-Junior, Junior, Senior, Combined), required. Example: Combined.
- **Start Date:** date, required (YYYY-MM-DD). Example: 2026-02-14.
- **End Date:** date, optional (YYYY-MM-DD). Example: 2026-02-16.
- **Start Time (?):** short text / time picker (?, HH:MM 24-hour), required. Example: 08:00.
- **End Time (?):** short text / time picker (?, HH:MM 24-hour), optional. Example: 18:00.
- **Venue / Location:** short text, required, max 120 characters. Example: Keonjhar Indoor Stadium.
- **Short Description:** long text, required, max 400 characters. Example: Sub-junior, junior, and senior Taolu & Sanda bouts at Keonjhar Indoor Stadium.
- **Event Photo:** image, required, max 1 image. Example: Keonjhar Indoor Stadium championship floor.
- **Event Photo Alt Text:** short text, required, max 150 characters. Example: Keonjhar District Wushu Championship arena.
- **Button Text:** short text, required, max 30 characters. Example: View Schedule.
- **Button Destination:** pick from another list (Contact Section, Dojos Page, Gallery Page, News Page, Achievements Page), required. Example: Contact Section.

#### 5. The list screen
- **Columns:** Event Title, Event Type, Age Category, Start Date, Venue / Location, Visibility (Shown / Hidden).
- **Search:** Search by Event Title, Venue, or Description.
- **Filters:** Filter by Event Type and Age Category.
- **Per page:** 20 items per page.

#### 6. Order
Ordered chronologically by Start Date ascending (soonest upcoming event first). Admins change order by editing Start Date.

#### 7. Uploads
- **Event Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires descriptive Event Photo Alt Text.

#### 8. Checks when saving
- Required fields must be non-empty.
- If End Date is provided and is earlier than Start Date, reject with "End Date cannot be earlier than Start Date."
- Invalid 24h Start Time/End Time rejects with "Enter a valid time (HH:MM).", and End Time earlier than Start Time on a single-day event rejects with "End Time must be after Start Time."

#### 9. Hide/Show and Delete
- **Initial state:** New events start **Shown** so schedules appear immediately on /events and the Home Calendar.
- **Delete confirmation:** "Delete event '[Event Title]'? This cannot be undone."
- **Linked items:** Removing or hiding an event automatically removes its derived date highlight from the Home Event Calendar.
- **Empty state:** Visitor /events page shows "No events match your filters" (or "No upcoming events scheduled yet." when none exist).

#### 10. Permissions
events.view, events.create, events.edit, events.hide, events.delete.

---

### Sheet 10: Dojos (dojos)

#### 1. Name and word
Dojos, dojos.

#### 2. What the visitor sees
Affiliated Dojos filterable card grid with timings, embedded mini-map, and "View Map" modal on /dojos, plus the Home Dojo dropdown, interactive district pin map, and Dojo preview cards on #dojos. *(Hero Affiliated Dojos count is derived automatically from visible Dojos.)*

![Dojos](screenshots/dojos.png)

#### 3. Type
Many.

#### 4. Fields
- **Dojo Name:** short text, required, max 80 characters. Example: Kalinga Nagar Dojo.
- **Full Dojo Name:** short text, optional, max 120 characters. Example: Kalinga Nagar Central Dojo.
- **Town / Area:** pick from another list (Keonjhar Town, Barbil, Anandapur, Joda, Champua), required. Example: Keonjhar Town.
- **Head Coach:** pick from another list (Members list), required. Example: Debashis Mohanty.
- **Training Styles:** pick from another list (multi-select: Taolu, Sanda, Weapons, Taijiquan), required (at least 1). Example: Taolu, Weapons.
- **Morning Start Time (?):** short text / time picker (?, HH:MM), optional. Example: 06:00.
- **Morning End Time (?):** short text / time picker (?, HH:MM), optional. Example: 08:00.
- **Evening Start Time (?):** short text / time picker (?, HH:MM), optional. Example: 17:00.
- **Evening End Time (?):** short text / time picker (?, HH:MM), optional. Example: 19:30.
- **Dojo Photo:** image, required, max 1 image. Example: Kalinga Nagar Central Dojo interior with mats.
- **Dojo Photo Alt Text:** short text, required, max 150 characters. Example: Kalinga Nagar Central Dojo interior with mats and weapon racks.
- **Full Address:** long text, required, max 250 characters. Example: Keonjhar Indoor Stadium, Mining Road, Keonjhar 758001.
- **Nearby Landmark:** short text, optional, max 100 characters. Example: Opposite District Sports Office.
- **Short Map Label:** short text, required, max 50 characters. Example: Mining Road · Keonjhar.
- *(Open question ?: whether Map Pin Position on the Home SVG district map stays code-mapped per Town / Area or becomes an admin coordinate field.)*

#### 5. The list screen
- **Columns:** Dojo Name, Town / Area, Head Coach, Training Styles, Visibility (Shown / Hidden).
- **Search:** Search by Dojo Name, Head Coach, or Address.
- **Filters:** Filter by Town / Area and Training Style.
- **Per page:** 20 items per page.

#### 6. Order
Ordered by creation / fixed directory order (Headquarters first, followed by district blocks), or optional Display Order if added (?). Admin edits fields directly; Home map pins highlight dynamically.

#### 7. Uploads
- **Dojo Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires Dojo Photo Alt Text.

#### 8. Checks when saving
- Required fields (Dojo Name, Town / Area, Head Coach, Training Styles, Dojo Photo, Dojo Photo Alt Text, Full Address, Short Map Label) cannot be blank.
- At least one training style must be checked.
- If a session Start Time is filled, its paired End Time must be later than Start Time ("End Time must be after Start Time").
- Selected Head Coach must exist in Members.

#### 9. Hide/Show and Delete
- **Initial state:** New dojos start **Shown** and immediately increment the Hero Affiliated Dojos count.
- **Delete confirmation:** "Delete dojo '[Dojo Name]'? Members assigned to this dojo will have their Assigned Dojo cleared."
- **Linked items:** Members whose Assigned Dojo references a deleted dojo automatically have Assigned Dojo cleared (null) rather than breaking Member records.
- **Empty state:** Visitor /dojos page displays "No training centers listed yet."

#### 10. Permissions
dojos.view, dojos.create, dojos.edit, dojos.hide, dojos.delete.

---

### Sheet 11: Gallery Albums (gallery)

#### 1. Name and word
Gallery Albums, gallery.

#### 2. What the visitor sees
The 4-card Albums Strip and album filter pills at /gallery, plus the interactive Album Viewer Modal (#album-modal) displaying photos and videos belonging to the clicked album. *(Photo and video counts per album are calculated automatically.)*

![Gallery Albums](screenshots/gallery.png)

#### 3. Type
Many.

#### 4. Fields
- **Album Name:** short text, required, max 80 characters. Example: District Championships.
- **Album Cover Photo:** image, required, max 1 image. Example: Opening ceremony arena floor.
- **Album Cover Alt Text:** short text, required, max 150 characters. Example: Athletes lined up at the 17th District Wushu Championship.

#### 5. The list screen
- **Columns:** Cover thumbnail, Album Name, Computed Item Count (Photos · Videos), Visibility (Shown / Hidden).
- **Search:** Search by Album Name.
- **Filters:** None needed.
- **Per page:** 20 items per page.

#### 6. Order
Ordered newest created / updated first (or alphabetical by Album Name if configured).

#### 7. Uploads
- **Album Cover Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires Album Cover Alt Text.

#### 8. Checks when saving
- Album Name and Album Cover Photo cannot be empty.
- Duplicate Album Name shows "An album with this name already exists."

#### 9. Hide/Show and Delete
- **Initial state:** New albums start **Shown** immediately so photos/videos can be assigned right away.
- **Delete confirmation:** If the album has 0 media items: "Delete album '[Album Name]'?" If the album still contains Photos or Videos: refuse delete and prompt "Move or delete all photos and videos inside '[Album Name]' before deleting the album."
- **Linked items:** Hiding an album (gallery.hide) hides that album and its items from the public /gallery strip without deleting any linked Photos or Videos.
- **Empty state:** Visitor /gallery displays "No gallery albums available yet."

#### 10. Permissions
gallery.view, gallery.create, gallery.edit, gallery.hide, gallery.delete.

---

### Sheet 12: Gallery Photos (photos)

#### 1. Name and word
Gallery Photos, photos.

#### 2. What the visitor sees
Individual photo cards in the /gallery grid (All Media or Photos filter) and inside #album-modal with title, album label, short caption, and full-size view.

![Gallery Photos](screenshots/photos.png)

#### 3. Type
Many.

#### 4. Fields
- **Album:** pick from another list (Gallery Albums), required. Example: District Championships.
- **Title:** short text, required, max 100 characters. Example: Opening Ceremony March-Past.
- **Capture Date:** date, required (YYYY-MM-DD). Example: 2026-02-14.
- **Short Caption:** short text, optional, max 150 characters. Example: 17th District Championship · Keonjhar.
- **Photo:** image, required, max 1 image. Example: District championship march-past photograph.
- **Photo Alt Text:** short text, required, max 150 characters. Example: Wushu athletes performing synchronized form during opening ceremony.

#### 5. The list screen
- **Columns:** Photo thumbnail, Title, Album, Capture Date, Visibility (Shown / Hidden).
- **Search:** Search by Title or Short Caption.
- **Filters:** Filter by Album.
- **Per page:** 24 items per page.

#### 6. Order
Ordered newest Capture Date first (YYYY-MM-DD descending). Admins change order by adjusting Capture Date.

#### 7. Uploads
- **Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1 per record. Requires Photo Alt Text.

#### 8. Checks when saving
- Album must reference an existing album.
- Title, Capture Date, Photo, and Photo Alt Text cannot be empty.
- Future dates beyond expected range or invalid date format show "Enter a valid Capture Date (YYYY-MM-DD).".

#### 9. Hide/Show and Delete
- **Initial state:** New photos start **Shown** immediately after upload so admins see them in the gallery without an extra step.
- **Delete confirmation:** "Delete photo '[Title]'? This cannot be undone."
- **Linked items:** Automatically updates the parent album's Photos count badge (galleryService.js).
- **Empty state:** Visitor /gallery shows EmptyState "No media items match these filters" with a "Show All Media" reset button.

#### 10. Permissions
photos.view, photos.create, photos.edit, photos.hide, photos.delete.

---

### Sheet 13: Gallery Videos (videos) ?

#### 1. Name and word
Gallery Videos, videos. *(Video hosting/storage approach marked ? per Section 4.)*

#### 2. What the visitor sees
Video cards in /gallery (Videos filter & #album-modal) plus the Video Highlights grid and preview popup modal on Home (#video-highlights). Valid YouTube links play immediately inside the modal iframe, while video cards without a video link yet display no play-arrow button and open a preview modal displaying the cover frame and metadata cleanly.

![Gallery Videos](screenshots/videos.png)

#### 3. Type
Many.

#### 4. Fields
- **Album:** pick from another list (Gallery Albums), required. Example: District Championships.
- **Title:** short text, required, max 120 characters. Example: Changquan Gold Routine — Subhashree Mahanta.
- **Capture Date:** date, required (YYYY-MM-DD). Example: 2026-02-15.
- **Short Caption:** short text, optional, max 150 characters. Example: South Asian Championship · 02:18.
- **Video Cover Photo:** image, required, max 1 image. Example: Still frame from Changquan routine.
- **Video Cover Alt Text:** short text, required, max 150 characters. Example: Changquan Gold Routine video highlight thumbnail.
- **Video Link (?):** link (YouTube URL or future video host ?), required (?, max 300 characters). Example: https://www.youtube.com/watch?v=dQw4w9WgXcQ *(currently blank '' until verified KDWA videos are supplied)*.
- **Duration (?):** short text (MM:SS, manual vs auto-fetched ?), optional, max 10 characters. Example: 02:18.

#### 5. The list screen
- **Columns:** Cover thumbnail, Title, Album, Capture Date, Has Valid Video Link (Yes / No), Visibility (Shown / Hidden).
- **Search:** Search by Title or Short Caption.
- **Filters:** Filter by Album.
- **Per page:** 20 items per page.

#### 6. Order
Ordered newest Capture Date first (YYYY-MM-DD descending).

#### 7. Uploads
- **Video Cover Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires Video Cover Alt Text.
- **Video File / Embed (?):** Storage method undecided (?): currently validated YouTube URLs rendered via youtube-nocookie.com; direct video file upload limits depend on the team's decision in Part G.

#### 8. Checks when saving
- Album, Title, Capture Date, Video Cover Photo, and Video Cover Alt Text cannot be empty.
- Non-empty Video Link must start with https:// and match approved YouTube hostnames (youtube.com, youtu.be, youtube-nocookie.com), or show "Enter a valid https:// YouTube URL."

#### 9. Hide/Show and Delete
- **Initial state:** New video entries start **Shown**; if Video Link is empty, the card renders safely without a play button.
- **Delete confirmation:** "Delete video '[Title]'? This cannot be undone."
- **Linked items:** Automatically updates the parent album's Videos count badge and removes the video from Home #video-highlights.
- **Empty state:** Visitor /gallery shows "No media items match these filters"; Home #video-highlights hides the video cards gracefully.

#### 10. Permissions
videos.view, videos.create, videos.edit, videos.hide, videos.delete.

---

### Sheet 14: Achievements (achievements)

#### 1. Name and word
Achievements, achievements.

#### 2. What the visitor sees
Championship Medalists filterable grid (by Tier & Age Category) and 3-card Milestone Summary Strip at /achievements, plus the Championship Medalists carousel on Home (#achievements). *(Hero medal counter derives automatically from Achievements ?.)*

![Achievements](screenshots/achievements.png)

#### 3. Type
Many.

#### 4. Fields
- **Athlete Name:** short text, required, max 80 characters. Example: Subhashree Mahanta.
- **Age Category:** pick from another list (Sub-Junior, Junior, Senior), required. Example: Senior.
- **Competition Level:** pick from another list (International, National, State), required. Example: International.
- **Medal Won:** pick from another list (Gold, Silver, Bronze), required. Example: Gold.
- **Event / Championship Name:** short text, required, max 120 characters. Example: South Asian Wushu.
- **Achievement Summary:** long text, required, max 300 characters. Example: Changquan & Jianshu champion representing India from Keonjhar Town.
- **Athlete Photo:** image, required, max 1 image. Example: Podium photograph of Subhashree Mahanta.
- **Athlete Photo Alt Text:** short text, required, max 150 characters. Example: Subhashree Mahanta holding international gold medal.

#### 5. The list screen
- **Columns:** Athlete Name, Competition Level, Age Category, Medal Won, Event Name, Visibility (Shown / Hidden).
- **Search:** Search by Athlete Name or Event Name.
- **Filters:** Filter by Competition Level and Age Category.
- **Per page:** 20 items per page.

#### 6. Order
Ordered by tier importance (International → National → State) then newest added first.

#### 7. Uploads
- **Athlete Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires Athlete Photo Alt Text.

#### 8. Checks when saving
- Required fields must be non-empty.
- Age Category, Competition Level, and Medal Won must match allowed choices; invalid values show "Select a valid choice."

#### 9. Hide/Show and Delete
- **Initial state:** New achievements start **Shown** immediately after saving and update the derived medal totals (?).
- **Delete confirmation:** "Delete achievement record for [Athlete Name]? This cannot be undone."
- **Linked items:** Automatically recalculates Hero and Milestone summary counts (?).
- **Empty state:** Visitor /achievements shows EmptyState "No medalists match these filters" with a "Show All Medalists" button.

#### 10. Permissions
achievements.view, achievements.create, achievements.edit, achievements.hide, achievements.delete.

---

### Sheet 15: Members (members)

#### 1. Name and word
Members, members.

#### 2. What the visitor sees
Both the Association Leadership Tree (built automatically from Reports To) and the role-filterable Members Directory at /members, plus the pulled Association Leadership Tree on Home (#members). *(Hero Certified Coaches counter derives automatically ?.)*

![Members](screenshots/members.png)

#### 3. Type
Many.

#### 4. Fields
- **Full Name:** short text, required, max 80 characters. Example: Debashis Mohanty.
- **Role Category:** pick from another list (Executive Board, Head Coaches, Referees & Judges), required. Example: Executive Board.
- **Official Title / Designation:** short text, required, max 80 characters. Example: General Secretary.
- **Reports To (For Hierarchy Tree):** pick from another list (Members list — leave blank for top executive head), optional. Example: Debashis Mohanty.
- **Assigned Dojo:** pick from another list (Dojos list), optional. Example: Kalinga Nagar Dojo.
- **Short Bio / Credentials:** long text, required, max 250 characters. Example: NIS Certified Coach & National Judge · District Head.
- **Profile Photo:** image, required, max 1 image. Example: Headshot of Debashis Mohanty.
- **Profile Photo Alt Text:** short text, required, max 150 characters. Example: Debashis Mohanty, General Secretary.
- **Is Certified Coach (?):** yes or no, optional (? — confirm whether kept or derived from Role Category). Example: Yes.

#### 5. The list screen
- **Columns:** Full Name, Role Category, Official Title, Assigned Dojo, Visibility (Shown / Hidden).
- **Search:** Search by Full Name or Official Title.
- **Filters:** Filter by Role Category and Assigned Dojo.
- **Per page:** 20 items per page.

#### 6. Order
Ordered by hierarchy level (Reports To === null executive root first, followed by department heads and remaining directory members).

#### 7. Uploads
- **Profile Photo:** stored on Cloudinary (optimized WebP). Allowed formats: .jpg, .jpeg, .png, .webp. Max file size: 5 MB, count 1. Requires Profile Photo Alt Text.

#### 8. Checks when saving
- Required fields cannot be blank.
- A member cannot select themselves as Reports To (circular hierarchy blocked with "A member cannot report to themselves.").
- Assigned Dojo and Reports To, when set, must reference existing records.

#### 9. Hide/Show and Delete
- **Initial state:** New members start **Shown** and appear immediately in the Directory and Tree (if Reports To is set).
- **Delete confirmation:** "Delete member '[Full Name]'? Subordinates and dojos referencing this person will be unlinked."
- **Linked items:** Members reporting to a deleted member have Reports To cleared (null), and Dojos referencing them require re-assigning a Head Coach.
- **Empty state:** Directory shows "No members found" and Leadership Tree hides cleanly if no root member is present.

#### 10. Permissions
members.view, members.create, members.edit, members.hide, members.delete.

---

### Sheet 16: Sponsors / Supported By (sponsors)

#### 1. Name and word
Sponsors / Supported By, sponsors.

#### 2. What the visitor sees
Horizontal Supported By carousel strip displayed on both the Home page (#sponsors-section) and the Members page (/members) when enabled globally in Platform Admin Settings.

![Sponsors and Supported By](screenshots/sponsors.png)

#### 3. Type
Many.

#### 4. Fields
- **Organization Name:** short text, required, max 80 characters. Example: Odisha State Wushu.
- **Organization Logo:** image, required, max 1 image. Example: Verified monochrome/full-colour emblem SVG/PNG/WebP.
- **Organization Logo Alt Text:** short text, required, max 120 characters. Example: Odisha State Wushu Association official emblem.

#### 5. The list screen
- **Columns:** Logo preview, Organization Name, Visibility (Shown / Hidden).
- **Search:** Search by Organization Name.
- **Filters:** None needed.
- **Per page:** 20 items per page.

#### 6. Order
Ordered by creation order (or optional numeric Display Order if needed); Carousel scrolls smoothly left-to-right.

#### 7. Uploads
- **Organization Logo:** stored on Cloudinary (transparent PNG/SVG/WebP). Allowed formats: .png, .svg, .webp, .jpg. Max file size: 2 MB, count 1. Requires Organization Logo Alt Text. *(Protected marks like Olympic rings must never be uploaded without written authorization.)*

#### 8. Checks when saving
- Organization Name, Organization Logo, and Organization Logo Alt Text cannot be empty.

#### 9. Hide/Show and Delete
- **Initial state:** New sponsors start **Shown**, subject to the global Platform Admin Sponsors Strip toggle being On.
- **Delete confirmation:** "Delete sponsor '[Organization Name]'? Make sure you have permission before displaying any third-party logo."
- **Linked items:** None linked. If zero visible sponsors remain (or if Platform Admin toggles the strip off), #sponsors-section does not render on Home or /members.
- **Empty state:** Strip hides automatically when empty so no broken container is shown to visitors.

#### 10. Permissions
sponsors.view, sponsors.create, sponsors.edit, sponsors.hide, sponsors.delete. *(Global strip Show/Hide toggle belongs strictly to Platform Admin under Site Settings, Part D.)*

---

### Sheet 17: FAQs (faqs)

#### 1. Name and word
FAQs, faqs.

#### 2. What the visitor sees
Full searchable and topic-filterable FAQs accordion list at /faqs, plus the preview FAQs accordion (#faqs) on Home.

![FAQs](screenshots/faqs.png)

#### 3. Type
Many.

#### 4. Fields
- **Topic:** pick from another list (Admissions, Training & Gear, Competitions, Safety & Rules), required. Example: Admissions.
- **Question:** short text, required, max 150 characters. Example: What age groups can join Wushu training in Keonjhar?
- **Answer:** long text, required, max 1000 characters. Example: Sub-junior athletes can start from age 6, with structured Junior (12–17) and Senior (18+) batches across both Taolu forms and Sanda sparring.
- **Open by Default:** yes or no, optional. Example: Yes.

#### 5. The list screen
- **Columns:** Question, Topic, Open by Default (Yes / No), Visibility (Shown / Hidden).
- **Search:** Search by Question or Answer text.
- **Filters:** Filter by Topic.
- **Per page:** 20 items per page.

#### 6. Order
Ordered by creation / topic sequence (default Open by Default question appears expanded at the top).

#### 7. Uploads
None.

#### 8. Checks when saving
- Topic, Question, and Answer cannot be blank.
- Exceeding limits shows "Question cannot exceed 150 characters" or "Answer cannot exceed 1000 characters".

#### 9. Hide/Show and Delete
- **Initial state:** New FAQs start **Shown** immediately after saving.
- **Delete confirmation:** "Delete this FAQ? This cannot be undone."
- **Linked items:** None linked; Home #faqs preview automatically updates from visible FAQs (card count controlled in Platform Admin Site Settings).
- **Empty state:** Visitor /faqs shows EmptyState "No matching questions found" with "Show All FAQs" reset button.

#### 10. Permissions
faqs.view, faqs.create, faqs.edit, faqs.hide, faqs.delete.

---

### Sheet 18: Contact Details (contact)

#### 1. Name and word
Contact Details, contact.

#### 2. What the visitor sees
The District Headquarters card (with interactive mini-map and "View Map" popup linking to Google Maps) on both /contact and Home #contact, alongside the Visitor Inquiry Form. **Contact Details owns Office Address, Official Email, and Official Phone, which the global Footer (Sheet 3) reads automatically with zero duplicate storage.**

![Contact Details](screenshots/contact.png)

#### 3. Type
One.

#### 4. Fields
- **Office Title:** short text, required, max 80 characters. Example: District Headquarters.
- **Office Address:** long text (multi-line lines), required, max 250 characters. Example: Keonjhar Indoor Stadium, Mining Road / Keonjhar, Odisha 758001.
- **Official Email:** short text (valid email), required, max 120 characters. Example: contact@keonjharwushu.org.
- **Official Phone:** short text, required, max 20 characters. Example: +91 6766 254 810.
- **Office Hours:** short text, required, max 80 characters. Example: Mon–Sat · 06:00–10:00 & 16:30–19:30.
- **Map Pin Label:** short text, optional, max 50 characters. Example: Mining Road · Keonjhar.

#### 5. The list screen
Not needed.

#### 6. Order
Not needed.

#### 7. Uploads
None *(uses existing Dojo background image or fixed backdrop; contact details hold text/contact info only)*.

#### 8. Checks when saving
- Office Title, Office Address, Official Email, Official Phone, and Office Hours cannot be blank.
- Invalid Official Email rejects with "Enter a valid official email address."
- Office Address with zero non-empty lines rejects with "Enter at least one address line."

#### 9. Hide/Show and Delete
Not needed.

#### 10. Permissions
contact.view, contact.edit.

---

## Part C. Messages from visitors

KDWA has **one visitor-submitted form**, rendered in two places using the same shared ContactSection component:
- On the **Home page** (/#contact)
- On the dedicated **Contact page** (/contact)

### 1. Fixed Visitor Form Fields & Validation Limits
*(The form questions and dropdown topic choices remain fixed in application code — not CMS-editable.)*

| Field | Kind | Required | Limits & Rules |
|---|---|---|---|
| **Full Name** | Short text | Yes | 2 to 80 characters |
| **Email Address** | Email (type="email") | Yes | Valid email format (name@domain.tld), max 120 characters |
| **Phone Number** | Tel (type="tel") | No | Optional; max 15 characters; 10-digit Indian mobile validation (+91 optional) |
| **Select Inquiry Topic** | Fixed Dropdown | Yes | Fixed options: Get Your Dojo Featured, Dojo Admission & Introductory Session, District Championship & Sanda Camp, Coaching & Officiating Certification, Sponsorship & School Outreach, General Inquiry |
| **Your Inquiry (Message Body)** | Long text | Yes | 10 to 1000 characters (live character counter shown) |
| **Consent Checkbox (?)** | Checkbox (fixed UI gate) | Yes | Fixed prompt: "I agree to be contacted by Keonjhar District Wushu Association regarding my inquiry." — visitor must tick before sending (? confirm whether consent flag/timestamp should also be saved with each message in MongoDB) |

On submission, the server re-validates every field independently and records **Submitted Date and Time** automatically (read-only).

### 2. Visitor Feedback & Demo vs. Live Behavior
- **Live Server Mode (Success):** Only after POST /api/contact persists the record in MongoDB (201 Created) does the form reset its fields and display: "Thank you! Your inquiry has been recorded by KDWA."
- **Validation Error / Failure:** Inline field errors appear beneath invalid inputs without clearing the visitor's typed text. If the server returns 400, 429, or 5xx (or network failure), an error alert renders (e.g. "Unable to send inquiry right now.") and preserves user input.
- **Static Demo Mode (When API is offline / unconfigured):** Never claims "received"; shows { sent: false } and displays "Demo mode: this message is not sent anywhere yet."

### 3. Spam Prevention (Rate Limiting)
- POST /api/contact rate-limits repeated submissions per IP address to stop automated spam (5 submissions per 15 minutes per IP ? — confirm exact limit in Part G). Requests above the limit receive HTTP 429 Too Many Requests with a "Too many inquiries submitted. Please try again later." message.

### 4. Inbox Screen (Contact Messages, word: messages)
- **Columns shown in list:** Visitor Name, Inquiry Topic, Email Address, Phone Number (or "—"), Submitted Date & Time (sorted newest first).
- **Opening & Reading:** Clicking a row (or viewing the card) shows the full read-only Message Body alongside all submitted contact fields. Admins can **never** edit what a visitor wrote, and there are no internal Status or Admin Notes fields.
- **Deleting:** Clicking Delete prompts "Delete message from [Visitor Name]? This cannot be undone." before permanently deleting the record.
- **Permissions:** Only messages.view and messages.delete (no create, edit, or hide).

---

## Part D. Platform admin

### 1. Admin Account Lifecycle
- **First Account Creation:** The very first **Platform Admin** account is seeded directly on the server during initial deployment setup (npm run seed / server CLI). There is **no public sign-up page**.
- **Creating an Admin Account (through Admin Panel):** Only the Platform Admin creates initial Association Admin accounts from the Users screen by entering:
  - Full Name (required, max 80 chars)
  - Email (required, unique, valid email, max 120 chars)
  - Assigned Role(s) (at least one role)
  - Initial Password (?: Platform Admin sets a temporary initial password and shares it securely outside the app, OR system sends a one-time setup link — see Part G ?)
- **Editing, Disabling (Hide/Show), Deleting & Password Reset:**
  - Platform Admin can edit any non-Platform-Admin user's Full Name, Email, and Assigned Role(s).
  - Platform Admin can turn an account off/on (Hide/Show) so a deactivated staff member immediately loses login access while preserving audit/user history.
  - Platform Admin can delete unused non-Platform-Admin accounts after confirmation.
  - When any admin forgets their password, they request a reset from the Platform Admin, who issues a new temporary password for them (forcing an immediate change on login ?).

### 2. Platform Admin-Only Site Settings (Settings, word: settings)
These global settings cannot be seen or changed by Association Admins or custom roles:

| Setting | Kind | What it changes on the visitor website |
|---|---|---|
| **Association Logo** | Image (Cloudinary) | Controls the emblem image displayed beside the association title in the sticky Header across all pages |
| **Show Supported By / Sponsors Strip** | Yes / No | Globally shows or hides #sponsors-section on both Home and Members pages |
| **Sponsors Strip Heading** | Short text | Controls the label above the Sponsors strip (default: "Supported By:") |
| **Theme & Color Tokens** | Theme Config | Controls Light/Dark palette defaults and Emerald/Amber design tokens across the entire website |
| **Typography / Fonts** | Font Config | Controls heading (Cormorant Garamond), body (Lato), and mono (Source Code Pro) font pairings |
| **Layout & Spacing** | Layout Config | Controls container spacing and section layout rules |
| **Home Card Counts** | Numbers (4 settings) | Controls how many items appear in Home previews (Latest News, Upcoming Events, Video Highlights, FAQs Preview) |

### 3. Powers Exclusive to the Platform Admin
- Always holds **every permission** automatically across every content screen, even as new screens or roles are added.
- Sole user allowed to open and save Site Settings (settings).
- Protected account: **no other user** (including full Association Admins) can edit, turn off, delete, or reset the Platform Admin account.

---

## Part E. Users, roles and permissions

All user and role management uses the canonical permission words **users** and **roles**.

### 1. Roles List Screen
Displays all defined roles in a table with:
- Role Name (e.g., Association Admin, News Writer, Media Volunteer)
- Short Description
- People Count (live count of users assigned that role)
- Actions: Edit (roles.edit), Delete (roles.delete ?)

### 2. Create / Edit Role Screen & Full Permission Checkbox Matrix
- **Fields:** Role Name (short text, required, max 60 chars) and Short Description (short text, optional, max 200 chars).
- **Permission Matrix Table:** Every screen from Part A appears as a row with checkboxes strictly matching the actions allowed for its Type (One / Navbar: view, edit; Many: all 5 actions; Sent by visitors: view, delete; Users: view, create, edit, hide, delete ?; Roles: view, create, edit, delete ?; Site Settings: Platform Admin-only, never assignable to custom roles).

| Screen (Word) | view | create | edit | hide | delete |
|---|---|---|---|---|---|
| Branding (branding) | ☐ | — | ☐ | — | — |
| Navbar (navbar) | ☐ | — | ☐ | — | — |
| Footer (footer) | ☐ | — | ☐ | — | — |
| Hero Banner (hero) | ☐ | — | ☐ | — | — |
| Active Athletes (athletes) ? | ☐ | — | ☐ | — | — |
| About Wushu & KDWA (about) | ☐ | — | ☐ | — | — |
| Testimonials (testimonials) | ☐ | ☐ | ☐ | ☐ | ☐ |
| News & Live Updates (news) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Events (events) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Dojos (dojos) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gallery Albums (gallery) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gallery Photos (photos) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gallery Videos (videos) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Achievements (achievements) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Members (members) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sponsors (sponsors) | ☐ | ☐ | ☐ | ☐ | ☐ |
| FAQs (faqs) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Contact Details (contact) | ☐ | — | ☐ | — | — |
| Contact Messages (messages) | ☐ | — | — | — | ☐ |
| Users (users) ? | ☐ | ☐ | ☐ | ☐ | ☐ |
| Roles (roles) ? | ☐ | ☐ | ☐ | — | ☐ |
| Site Settings (settings) | Platform Admin Only | Platform Admin Only | Platform Admin Only | — | — |

### 3. Users List Screen
Displays every admin/staff account in a table with:
- Full Name, Email, Assigned Role(s), Account State (Active / Off), Actions (Edit, Turn Off/On, Reset Password [Platform Admin], Delete).

### 4. Create / Edit User Screen
- **Fields:** Full Name (required, max 80 chars), Email (required, unique), Password (required on create, min 8 chars; optional reset on edit), Assigned Role(s) (checkbox/multi-select from Roles, at least 1 required).

### 5. Turning a User Off (users.hide)
- For users, Hide/Show means **activating or deactivating the user account**.
- When turned Off (isActive: false), the person cannot log in and any existing JWT token is rejected on the next API call, **without deleting** their account record or past activity. Turning it back On restores access immediately.

### 6. Permission Words (users and roles) & Actions ?
- **users** (users.view, users.create, users.edit, users.hide, users.delete ?):
  - view: view the users list; create: onboard new staff accounts (? see Part G Q1); edit: update names/roles; hide: suspend/reactivate accounts safely without data loss; delete: permanently remove unused non-Platform-Admin accounts (?).
- **roles** (roles.view, roles.create, roles.edit, roles.delete ?):
  - view: inspect role definitions; create / edit: create or adjust role permission bundles; delete: remove obsolete custom roles (handling assigned users per Part G Q3). No roles.hide action because roles are disabled by unassigning or deleting rather than hidden on a public page.

### 7. Safety Limits
1. **Platform Admin Protection (UI + Server):** Any API request (PUT, PATCH, DELETE, or password change) targeting a platform_admin account by a non-platform_admin caller is blocked with 403 Forbidden on the server, and Edit/Disable/Delete buttons for the Platform Admin row are hidden in the UI.
2. **Menu Hiding + Direct URL & API Enforcement:**
   - The frontend sidebar/tabs show only screens where the user has .view, and only buttons for actions they possess.
   - If a user pastes a restricted admin route directly into the browser address bar (or calls an API endpoint via curl/Postman), the server middleware (requirePermission / requirePlatformAdmin) validates the caller's JWT and role permissions on **every request** and returns 403 Forbidden (while direct browser navigation renders an "Access Denied" state instead of loading the screen).
3. **Zero Privilege Escalation (?):** Guarded per Part G Q2 so users cannot grant permissions they do not hold or assign Platform Admin settings.

---

## Part F. My account

- **Login (/admin/login):**
  - Fields: Email Address (required, valid email) and Password (required, masked input).
  - **Wrong-password protection:** Repeated consecutive wrong passwords temporarily lock or rate-limit login attempts (e.g., temporary 15-minute lockout after 5 consecutive failed attempts ? — exact threshold to be confirmed in Part G) and return a generic "Invalid email or password" error so attackers cannot enumerate valid emails.
- **Logout & Session Expiry:**
  - Sign Out button clears the stored JWT session token and redirects to /admin/login.
  - If the user forgets to sign out, sessions automatically expire after 8 hours (JWT_EXPIRES_IN=8h); the next API action returns 401 Unauthorized and returns them to /admin/login.
- **Change My Own Password:**
  - Available in the dashboard header (Change Password) to every signed-in user regardless of role.
  - Fields: Current Password (required, verified against stored hash), New Password (required, minimum 8 characters ?), and Confirm New Password (must match New Password).
- **Forgot Password:**
  - No public unauthenticated email-reset flow in v0.1 (?): if a user forgets their password, they contact their **Platform Admin**, who sets a new temporary password via the Users screen so the user can log back in and change it immediately.
- **After Login:**
  - Every logged-in user sees a personalized dashboard header (Name, Role, Change Password, Sign Out), sidebar tabs **filtered strictly to screens where they have .view**, and inside each screen **only action buttons** (Create, Edit, Hide/Show, Delete) matching their granted permissions.

---

## Part G. Questions

### Section 8 Questions (2–5 Lines Each)

1. **Can an admin create another admin, or can only the platform admin do that? Why?**  
   Only the **Platform Admin** should create full-access Association Admin accounts, while Association Admins (if granted users.create and roles.*) should only create limited custom-role users under their own permission ceiling. Separating account creation prevents unauthorized admin sprawl or accidental privilege escalation. *(We will confirm the exact users.create boundary in the team meeting ?.)*

2. **Can a person give a role a permission they don't have themselves? What could go wrong if they can?**  
   **No.** Nobody should ever be allowed to grant a role (or user) a permission that they do not already possess. If they could, a user with only roles.edit and faqs.view could create a "Super Role" containing users.create or messages.delete, assign it to themselves, and escalate their own access past all organizational limits.

3. **An admin deletes a role while 3 people still have it. What should happen to those 3 people?**  
   Block the deletion and warn the admin ("Cannot delete: 3 active users are assigned to this role. Reassign them first."), rather than silently leaving those 3 users with zero permissions or breaking their accounts. This makes the impact visible so those 3 people can be cleanly moved to replacement roles before deleting the old role.

4. **Your association wants a media volunteer who only adds and changes photos. Write the exact permissions their role gets, using the words from your Part A.**  
   Their custom role ("Media Volunteer") receives: **gallery.view**, **photos.view**, **photos.create**, and **photos.edit**. They need gallery.view so the Photos form can load the list of Albums when attaching a new or updated photo, while omitting photos.hide, photos.delete, videos.*, and gallery.create/edit/hide/delete keeps them strictly limited to adding and updating photos.

5. **Should the admin panel keep a list of who changed what, and when? Yes or no, and why?** *(Not added to Parts A–F yet; for team meeting decision.)*  
   **Yes.** Because multiple coaches and committee members can share content duties, a lightweight activity log (who created, edited, hid, or deleted which record and when) helps resolve accidental edits or deleted schedules quickly without adding slow approval queues. We can keep it simple and read-only for the Platform Admin if the team agrees in the v1.0 review.

---

### All Items Marked ? Requiring Team Confirmation

| # | Location | Open Question (?) |
|---|---|---|
| 1 | Part A & Part B — Sheet 5 (athletes) | Keep **Active Athletes Count** as a manual One item (athletes.view, athletes.edit) or derive it automatically from a future registered athletes collection? |
| 2 | Part A Mapping Note & Part B — Sheet 15 (members) | Derive Hero **Certified Coaches** count from the Is Certified Coach boolean flag or directly from Role Category (Head Coaches)? |
| 3 | Part A Mapping Note & Part B — Sheet 14 (achievements) | Count Achievements rows 1:1 or sum individual/team medals for Hero & Milestone totals, and include all three tiers (Total Medals) vs only State + National? |
| 4 | Part B — Sheet 9 (events) & Sheet 10 (dojos) | Store Start Time and End Time as validated 24-hour HH:MM short-text strings or as a dedicated Time/ISO Date format in MongoDB? |
| 5 | Part A, Part B — Sheet 13 (videos) & Part G | Keep Gallery Videos as external youtube-nocookie.com links (Video Link required or optional?) or support uploaded/hosted video files, and should Duration be auto-fetched or manually entered? |
| 6 | Part B — Sheet 8 (news) | Keep the Where to Show placement dropdown on News items (Live Update + News Page / Live Update Only / News Page Only) or let Home/Ticker automatically pull latest visible News via news.hide? |
| 7 | Part B — Sheet 10 (dojos) | Keep Map Pin Position coordinates fixed per Town / Area in code or make pin placement admin-editable when adding a new dojo? |
| 8 | Part A Mapping Note — videos Home Preview | Should Home #video-highlights automatically pull the latest N visible Videos (controlled by Platform Admin card counts) or allow curated pinning? |
| 9 | Part A Mapping Note — Wrapper Headings | Keep static section wrapper headings ("Quick Links", "Contact Office", "Supported By:", "Association Leadership Tree") fixed in code or make them admin-editable? |
| 10 | Part C (messages) | Confirm the exact public contact form rate limit (e.g., 5 submissions per 15 minutes per IP) to enforce against spam. |
| 11 | Part D, Part E (users, roles) & Part F | Confirm exact users / roles action sets (users.create/users.delete restrictions, roles.delete user-block rule), initial password vs email invite setup, password complexity rules, and failed-login lockout threshold (e.g., 5 attempts / 15 minutes). |
| 12 | Part E (roles) | Confirm which default permission bundles should be seeded for non-Platform-Admin roles (e.g., a baseline Association Admin role) when initializing a new site. |
| 13 | Part C (messages) | Confirm whether the Visitor Inquiry Consent Checkbox ("I agree to be contacted by Keonjhar District Wushu Association regarding my inquiry.") remains a UI validation gate only or should also store a consentAccepted timestamp/flag on each submitted Contact Message record. |
