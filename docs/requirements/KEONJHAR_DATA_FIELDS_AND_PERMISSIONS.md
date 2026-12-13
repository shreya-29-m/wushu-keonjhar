# Keonjhar District Wushu Association — Data Fields & Permissions

> Source: `keonjhar_PRD.pdf` (Day 4 Homework: Data Fields + Permissions)
> Scope: Frontend pages, admin-editable data fields, and Association Admin permissions.
> This document is a plain-English reference for implementation and review.

---

## 1. Purpose

This document lists:

- Every frontend page and main section of the website.
- The data fields the District Admin can add, edit, hide, or delete.
- Which fields are required.
- Which values are calculated automatically.
- The permissions available to the Association Admin at district level.

The Platform Admin has every permission and sets up each association and its admin accounts.

---

## 2. Field Types and Conventions

Allowed field types:

Text · Long text · Number · Date · Image · Multiple images · Link · Choice · Multiple Choice · Yes/No

Conventions:

- Date and Time fields use click-to-select Date and Time pickers. No manual typing.
- Choice and Multiple Choice option lists are managed centrally through Dropdown Editors.
- The admin never enters the same information twice.
- The Home Page automatically pulls data from the main sections.
- "ONE item" means a single fixed block that the admin edits.
- "MANY items" means a list where the admin can add, edit, hide, or delete multiple entries.

---

## 3. Frontend Pages and Main Sections

| Page / Section | Type | Notes |
|---|---|---|
| Global — Branding | ONE item | Association name, short name, subtitle, logo |
| Global — Footer | ONE item | Intro, address, email, phone, copyright |
| Global — Sponsors Strip Visibility | ONE item | Show or hide the sponsors strip |
| Home Page | Multiple sections | Hero, counters, about, testimonials, auto-pulled sections |
| News Page | MANY items | News and live update posts |
| Events Page | MANY items | Upcoming events and camps |
| Dojos Page | MANY items | Affiliated dojos and training centres |
| Gallery Page | MANY items | Albums, photos, videos |
| Achievements Page | MANY items | Championship medalists |
| Members Page | MANY items | Association members, coaches, officials |
| Sponsors / Supported By | MANY items | Supporting organizations |
| FAQs Page | MANY items | Questions and answers |
| Contact Section | ONE + MANY | Office details and inquiry topic dropdown |
| Admin Inbox | MANY items | Visitor contact messages |

---

## 4. Data Fields

### 4.1 Global / Shared Components — All Pages

#### Branding — ONE item

> Theme and Layout are managed by the Platform Admin only.

| Field | Type | Required |
|---|---|---|
| Association Short Name | Text | Yes |
| Association Subtitle | Text | Yes |
| Association Full Name | Text | Yes |
| Association Logo | Image | No |

#### Footer — ONE item

| Field | Type | Required |
|---|---|---|
| Short Intro | Long text | Yes |
| Office Address | Long text | Yes |
| Official Email | Text | Yes |
| Official Phone | Text | Yes |
| Copyright Line | Text | Yes |

#### Sponsors Strip Visibility — ONE item

| Field | Type | Required |
|---|---|---|
| Show "Supported By / Sponsors" Strip | Yes/No | Yes |

---

### 4.2 Home Page

#### Top Hero Banner — ONE item

| Field | Type | Required |
|---|---|---|
| Top Badge Text | Text | Yes |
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

#### Active Athletes Counter — ONE item

| Field | Type | Required |
|---|---|---|
| Active Athletes Count | Number | Yes |
| Show "+" Sign Next to Number | Yes/No | No |

Automatically calculated from their lists:

- Certified Coaches
- Affiliated Dojos
- Total Medals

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
| Photograph | Image | No |
| Display Order | Number | No |
| Approved for Publication | Yes/No | Yes |

Role options:

- Athlete
- Parent
- Coach
- Alumni
- Others

#### Home Page Sections Pulled Automatically

These sections do not need duplicate entry. They update automatically from the main pages:

- Latest News and Live Updates — from News Page
- Explore Dojos, Map and Gallery — from Dojos Page and Gallery Page
- Upcoming Events and Calendar — from Events Page
- Video Highlights — from Gallery Page videos marked for Home
- Championship Medalists — from Achievements Page
- Association Leadership Tree — from Members Page
- Supported By / Sponsors Strip — from Sponsors section
- Frequently Asked Questions Preview — from FAQs Page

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

Where to Show options:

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

---

### 4.4 Events Page — MANY items

| Field | Type | Required |
|---|---|---|
| Event Title | Text | Yes |
| Event Type | Choice | Yes |
| Age Category | Choice | Yes |
| Start Date | Date | Yes |
| End Date | Date | No |
| Start Time | Text / Time Picker | Yes |
| End Time | Text / Time Picker | No |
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

---

### 4.5 Dojos Page — MANY items

| Field | Type | Required |
|---|---|---|
| Dojo Name | Text | Yes |
| Town / Area | Choice | Yes |
| Head Coach | Choice (Member Reference) | Yes |
| Training Styles | Multiple Choice | Yes |
| Morning Start Time | Text / Time Picker | No |
| Morning End Time | Text / Time Picker | No |
| Evening Start Time | Text / Time Picker | No |
| Evening End Time | Text / Time Picker | No |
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
| Full Description | Long text | Yes |
| Photo | Image | Yes |
| Highlight as Large Card | Yes/No | No |

#### Videos — MANY items

| Field | Type | Required |
|---|---|---|
| Album | Choice | Yes |
| Title | Text | Yes |
| Capture Date | Date | Yes |
| Short Caption | Text | No |
| Full Description | Long text | Yes |
| Video Cover Photo | Image | Yes |
| Video Link | Link | Yes |
| Highlight as Large Card | Yes/No | No |
| Also Show in Home Video Highlights | Yes/No | No |

Automatically calculated:

- Photos per Album
- Videos per Album
- Video Duration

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

- Total International medals
- Total National medals
- Total State medals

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

- Reports To is selected from existing Members/Roles. Leave blank for the top head.
- Assigned Dojo is selected from the Dojos list.
- The Leadership Hierarchy Tree and Members Directory are built automatically.

---

### 4.9 Supported By / Sponsors — MANY items

| Field | Type | Required |
|---|---|---|
| Organization Name | Text | Yes |
| Organization Logo | Image | Yes |
| Show on Website | Yes/No | Yes |

Note: The admin can hide the whole strip in Global Sponsors Strip Visibility, or hide any single organization here.

---

### 4.10 FAQs Page — MANY items

| Field | Type | Required |
|---|---|---|
| Topic | Choice | Yes |
| Question | Text | Yes |
| Answer | Long text | Yes |
| Show on Home Page | Yes/No | No |
| Open by Default | Yes/No | No |

Topic options:

- Admissions
- Training and Gear
- Competitions
- Safety and Rules

---

### 4.11 Contact Section — Home Page

#### District Headquarters and Office Hours — ONE item

| Field | Type | Required |
|---|---|---|
| Office Title | Text | Yes |
| Office Hours | Text | Yes |
| Map Pin Label | Text | No |

Note: Street Address is pulled automatically from the Global Office Address in Section 4.1, so it is updated only once.

#### Inquiry Form Topic Dropdown Options — MANY items

| Field | Type | Required |
|---|---|---|
| Topic Option Name | Text | Yes |

Examples:

- Dojo Admission Inquiry
- General Information
- Get Your Dojo Featured

---

### 4.12 Admin Inbox — Contact Messages — MANY items

| Field | Type | Required |
|---|---|---|
| Visitor Name | Text | Yes |
| Visitor Email | Text | Yes |
| Visitor Phone | Text | No |
| Inquiry Topic | Choice | Yes |
| Message Body | Long text | Yes |
| Submitted Date and Time | Date | Yes |
| Status | Choice | Yes |
| Admin Notes | Long text | No |

Status options:

- New
- Read
- Replied
- Archived

Notes:

- Visitor-submitted fields are read-only after submit.
- Submitted Date and Time is auto-recorded.
- Retention policy: 12 months default auto-archive; manual delete any time; bulk cleanup for Archived messages older than 24 months.

---

## 5. Auto-Calculated Fields

The admin does not enter these manually:

- Total Coaches
- Total Dojos
- Medal Counts — International, National, State
- Photos per Album
- Videos per Album
- Video Duration

---

## 6. Permissions — Association Admin at District Level

> The Platform Admin has every permission and sets up each association and its admin accounts.
> Home Page previews use the permissions of their main pages.

| Page or Section | One or Many | Permissions | Association Admin Gets It? |
|---|---|---|---|
| Branding | One | branding.view, branding.edit | Yes, all |
| Navbar | One | navbar.view | Yes, all |
| Footer | One | footer.view, footer.edit | Yes, all |
| Home Hero | One | hero.view, hero.edit | Yes, all |
| Active Athletes Counter | One | athletes.view, athletes.edit | Yes, all |
| About Wushu and About Association | One | about.view, about.edit | Yes, all |
| Testimonials | Many | testimonials.view, testimonials.create, testimonials.edit, testimonials.hide, testimonials.delete | Yes, all |
| News and Live Updates | Many | news.view, news.create, news.edit, news.hide, news.delete | Yes, all |
| Events | Many | events.view, events.create, events.edit, events.hide, events.delete | Yes, all |
| Dojos | Many | dojos.view, dojos.create, dojos.edit, dojos.hide, dojos.delete | Yes, all |
| Gallery (Albums) | Many | gallery.view, gallery.create, gallery.edit, gallery.hide, gallery.delete | Yes, all |
| Photos | Many | photos.view, photos.create, photos.edit, photos.hide | Yes, all |

### Permission Meaning

- `view` = can see the section
- `create` = can add a new entry
- `edit` = can edit an existing entry
- `hide` = can hide an entry from the website
- `delete` = can delete an entry

### Source Limitation

The PRD permissions table lists permissions only through Photos. It does not provide permission codes for:

- Achievements
- Members
- Sponsors
- FAQs
- Contact Section
- Admin Inbox

Do not invent permission codes for these sections. Add them only after the full permission matrix is confirmed.

---

## 7. Important Rules

1. The admin never enters the same information twice.
2. The Home Page automatically pulls data from:
   - News Page
   - Events Page
   - Dojos Page
   - Gallery Page
   - Achievements Page
   - Members Page
   - Sponsors section
   - FAQs Page
3. Required fields must be filled before saving. Otherwise, the card or page may look incomplete.
4. Dropdown options are managed centrally through Dropdown Editors. No code editing is needed.
5. Date and Time fields use pickers, not manual typing.
6. The Association Admin can perform only the actions allowed by the assigned permissions.
7. The Platform Admin has every permission and manages association/admin account setup.

---

## 8. Open Items to Confirm

These items are not fully specified in the PRD and should be confirmed before implementation:

1. Full permission codes for Achievements, Members, Sponsors, FAQs, Contact Section, and Admin Inbox.
2. Whether the project currently has a backend (the voice note mentions a Mongo/MERN backend, while the project memory file says the project is static with no backend).
3. Actual repository folder path to use: `Wushu Keonjhar` on Desktop or `/workspace`.
4. Whether Time fields should be stored as Text or a dedicated Time type in the backend.