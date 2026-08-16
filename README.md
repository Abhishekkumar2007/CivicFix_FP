# CivicFix

### Report. Track. Fix.

CivicFix is a civic-tech platform that lets citizens report local infrastructure problems — potholes, broken streetlights, garbage, water leakage, drainage issues, open manholes, and more — and track them transparently until resolution.

This is a **frontend-only** implementation: there is no backend server. All data is simulated with realistic mock data and persisted in the browser via `localStorage`, behind a Promise-based service layer designed to be swapped for real API calls later without touching the UI.

---

## Problem Statement

Civic infrastructure problems routinely go unreported or unresolved because there's no simple, transparent way for citizens to flag issues and see what happens next. Municipal departments lack a unified, prioritized view of what needs attention.

## Solution

CivicFix gives citizens a fast reporting flow (photo + location + description), a public tracking timeline for every report, and a map/feed to see what's happening nearby. Authorities get an operational dashboard to manage assigned issues, and administrators get platform-wide oversight, analytics, and moderation tools.

## Features

- **Public landing page** with live-feeling stats, category browser, and recently resolved issues
- **Explore** page — search, filter (category/status/priority/city/date), sort, and switch between grid / list / map views
- **Interactive map** (React Leaflet + OpenStreetMap) with priority-colored markers, popups, and filters
- **Multi-step Report Issue flow** — category → details → drag-and-drop photo upload → location (GPS simulation / map pin / search) → review → submit
- **Issue Detail page** — image gallery, status timeline, comments, upvote, follow, share
- **Authentication simulation** — login/register/logout with 3 demo roles (Citizen, Authority, Admin), stored in `localStorage`
- **Citizen dashboard** — stats, charts, recent reports, nearby issues, notifications
- **My Reports** — searchable/filterable/paginated table (responsive to cards on mobile)
- **Citizen profile** — editable profile, Civic Impact Score, levels, and badges (gamification)
- **Authority dashboard** — assigned-issue stats, issue management drawer (status/priority/assignment/notes), analytics, map
- **Admin dashboard** — platform-wide stats, issue management with bulk actions, user management (suspend/activate/change role), authority performance, category & department management, full analytics suite, platform map, audit log, settings (including a data-reset tool)
- **Notifications** — dropdown + full notification center, auto-generated on report submission and status changes
- **Dark mode** — light / dark / system, persisted, intentionally designed (not a naive invert)
- **Fully responsive** — 320px through 1920px, with mobile drawers/sidebars throughout
- **Accessible** — semantic HTML, keyboard navigation, focus states, ARIA labels, `prefers-reduced-motion` support
- **Loading, empty, and error states** everywhere — skeletons instead of blank screens
- **Toasts** (Sonner) for every meaningful action

## Screenshots

Run the app locally (see below) to explore the UI — it's best experienced live given the interactive map, charts, and animations.

## Tech Stack

- React 18 + Vite
- React Router v6
- Tailwind CSS
- Lucide React (icons)
- React Hook Form + Zod (validation)
- Recharts (charts)
- React Leaflet + Leaflet + OpenStreetMap (maps — no API key required)
- Framer Motion (animation)
- Sonner (toasts)
- Context API + `localStorage` (state & persistence)

## Architecture

```
UI Components  →  Context Providers  →  Services (Promise-based)  →  localStorage
```

Every data operation goes through a **service** (`src/services/*.js`) that returns a `Promise`, mimicking a real API client:

```js
await issueService.getIssues()
await issueService.createIssue(data, user)
await authService.login(email, password)
```

This means swapping to a real backend later is a matter of rewriting the internals of these service functions (e.g. to call `fetch('/api/issues')`) — **no component code needs to change.**

## Project Structure

```
src/
├── components/       # ui/, common/, layout/, issues/, maps/, charts/, dashboard/, forms/
├── pages/            # public/, auth/, citizen/, authority/, admin/
├── data/             # mock data generators
├── context/          # Auth, Issue, Notification, Theme
├── hooks/            # useDebounce, useMediaQuery, useClickOutside, useCountUp
├── routes/           # AppRoutes, ProtectedRoute, RoleRoute
├── services/         # authService, issueService, userService, notificationService,
│                     # analyticsService, auditService, seed
├── utils/            # storage, formatters, validators, helpers (incl. priority calculator)
├── constants/        # roles, statuses, priorities, categories, cities, storage keys
├── App.jsx
├── main.jsx
└── index.css
```

## Demo Credentials

| Role      | Email                        | Password      |
|-----------|-------------------------------|---------------|
| Citizen   | `citizen@civicfix.demo`       | `password123` |
| Authority | `authority@civicfix.demo`     | `password123` |
| Admin     | `admin@civicfix.demo`         | `password123` |

The login page also has one-tap buttons to autofill these.

## Installation

```bash
npm install
```

## Running Locally

```bash
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

## Building for Production

```bash
npm run build
npm run preview   # optional: preview the production build locally
```

## Mock Data

On first load, `src/services/seed.js` seeds `localStorage` once with:

- 58 realistic civic issues across 9 Indian cities (Bareilly, Lucknow, Delhi, Noida, Kanpur, Gorakhpur, Varanasi, Prayagraj, Agra)
- 15+ citizen users, 5 authority accounts, 1 admin
- 10 municipal departments, 12 issue categories
- Seeded comments and notifications

Because seeding only happens once (`civicfix_seeded_v1` flag), your changes (new reports, upvotes, status updates, etc.) persist across refreshes. Use **Admin → Settings → Reset Platform Data** to restore the original dataset at any time.

## LocalStorage Architecture

A small reusable utility (`src/utils/storage.js`) wraps `localStorage` with safe JSON parsing — corrupted or missing data never crashes the app; it falls back to sane defaults. All persisted keys live under a single `STORAGE_KEYS` map in `src/constants/index.js` for easy auditing.

## Frontend Authentication

Auth is fully simulated: `authService` checks credentials against the seeded user list, stores the "session" (the current user object, minus password) in `localStorage`, and every route is guarded client-side via `ProtectedRoute` / `RoleRoute`. There is no token, server session, or real security — **do not** use this pattern in production without a real backend.

## Future Backend Integration

To connect a real backend (e.g. Spring Boot, Node/Express):

1. Replace the internals of each function in `src/services/*.js` with real `fetch`/`axios` calls to your API — keep the same function signatures and return shapes.
2. Replace `authService`'s localStorage session with real JWT/cookie-based auth.
3. Remove `src/services/seed.js` and the mock data files once your backend supplies real data.
4. Everything else — components, pages, contexts, routing — needs no changes, since they only ever talk to the service layer.

An `.env.example` is included as a placeholder for a future `VITE_API_BASE_URL`.

## Future Improvements

- Marker clustering on the map for dense areas
- Real-time updates via WebSockets once a backend exists
- Server-side pagination and search
- Push notifications (Web Push API)
- Multi-language UI (Hindi toggle is scaffolded in Settings)
- Automated end-to-end tests

---

Built as a frontend showcase project. Not affiliated with any government body.
