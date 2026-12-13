# AGENTS.md — Keonjhar District Wushu Association

## 1. Project Context & Architecture
- **Frontend (`client/`):** React 19 + Vite 8 + Tailwind CSS v3 (`localhost:5173`).
- **Backend (`server/`):** Express 5 + Mongoose 9 + MongoDB (`localhost:4000`).
- **Specifications:**
  - `KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md` (data fields, auto-calculated fields, permissions)
  - `project_context_handover_memory.md` (Stitch 8-screen design parity)
  - `docs/implementation/README.md` (M1–M11 milestones & task files)

## 2. Coding & File Structure Rules
- **Max 400 lines per file:** Keep every component, data module, route, and model under 400 lines. Split into focused files/folders when needed.
- **No duplication:** Reuse shared components (`Navbar`, `Footer`, `SubpageBreadcrumb`, `SponsorsSection`, `useCarousel`).
- **Preserve working code:** Do not rewrite existing `M1` Home Page or `server/src/config/db.js` / `routes/health.js` unless a task explicitly requires it.
- **Stitch & PRD fidelity:** Follow Stitch light/dark tokens (`kdwa-theme`) and `KEONJHAR_DATA_FIELDS_AND_PERMISSIONS.md` field definitions.

## 3. Permission & Data Rules
- **Do not invent permission codes:** PRD Section 6 defines permission codes through `Photos` only. Do not invent codes for `Achievements`, `Members`, `Sponsors`, `FAQs`, `Contact Section`, or `Admin Inbox` without user confirmation.
- **No duplicate data entry:** Home Page sections pull from their respective main sections.
- **Immediate priority:** Complete `M1-T5` and `M2`–`M9` (public-facing website) before `M10`–`M11` (Backend & Admin CMS).

## 4. Implementation & Testing Workflow
1. Read `docs/implementation/README.md` and the target task file `docs/implementation/M<n>/M<n>-T<k>.md`.
2. Verify all task dependencies are `Completed`.
3. Implement **only** that task's scope.
4. Run `npm run ci` at the repo root (and any task-specific checks) before marking a task `Completed`.
5. Update task status in both the task `.md` file and `docs/implementation/README.md`.
