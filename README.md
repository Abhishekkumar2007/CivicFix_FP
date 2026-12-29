# CivicFix

### Report. Track. Fix.

CivicFix is a civic-tech platform that lets citizens report local infrastructure problems — potholes, broken streetlights, garbage, water leakage, drainage issues, open manholes, and more — and track them transparently until resolution.

The React frontend uses a Node.js API connected to Supabase PostgreSQL. Accounts, reports, comments, votes, follows, and notifications are stored in the database.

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
- **Accounts** — registration, server-side sessions, hashed passwords, and role-based staff access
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
- React Context API, Node.js API, Supabase PostgreSQL

## Architecture

```
UI components → Context providers → API services → Node API → Supabase PostgreSQL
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
├── data/             # category and city definitions
├── context/          # Auth, Issue, Notification, Theme
├── hooks/            # useDebounce, useMediaQuery, useClickOutside, useCountUp
├── routes/           # AppRoutes, ProtectedRoute, RoleRoute
├── services/         # API clients for auth, issues, settings, analytics, and admin data
├── utils/            # formatters, validators, helpers
├── constants/        # roles, statuses, priorities, default categories, cities
server/               # API and PostgreSQL schema
├── App.jsx
├── main.jsx
└── index.css
```

Create a citizen account from the registration page. Set `CIVICFIX_ADMIN_EMAIL` and a unique `CIVICFIX_ADMIN_PASSWORD` in `.env` to provision the first administrator on API startup. Demo accounts are disabled by default.

## Installation

Requires Node.js 22.9 or newer.

```bash
npm install
```

Copy `.env.example` to `.env`, then paste your Supabase PostgreSQL connection string into `DATABASE_URL`.

## Running Locally

Start the API in one terminal:

```bash
npm run server
```

Start the frontend in another terminal:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Building for Production

```bash
npm run build
npm run preview   # optional: preview the production build locally
```

## Deploying the application

The Node API can serve the built frontend and the `/api` endpoints from the same origin. For a single-service deployment (for example, Render Web Service), use:

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Health check path: `/api/health`

Configure these environment variables in the hosting dashboard (do not commit them): `DATABASE_URL`, `DATABASE_SSL_ROOT_CERT` (paste the Supabase CA certificate PEM, or provide a certificate file path), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=civicfix-issue-photos`, `AI_API_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `APP_PUBLIC_URL`, `NODE_ENV=production`, `CIVICFIX_ADMIN_EMAIL`, `CIVICFIX_ADMIN_NAME`, `CIVICFIX_ADMIN_CITY`, and a unique `CIVICFIX_ADMIN_PASSWORD` of at least 14 characters. For OpenRouter's free model router, use `AI_API_BASE_URL=https://openrouter.ai/api/v1` and `AI_MODEL=openrouter/free`. The first startup creates the administrator if that email is not already present. The production app uses same-origin `/api` requests, so no separate frontend API URL or cross-site cookie setup is needed.

Before inviting the public, create a **public** Supabase Storage bucket named `civicfix-issue-photos`, configure a custom domain and HTTPS, confirm Supabase backups and access controls, and use a dedicated production database. The API uploads issue photos to that bucket using the service-role key and saves only public URLs in PostgreSQL. Never expose the service-role key to the browser or commit it to Git.

## Supabase setup

1. In Supabase, click **Connect** in your project and copy the PostgreSQL URI. This is a long-running Node API, so use **Direct connection** when reachable; otherwise use **Session pooler**.
2. Copy `.env.example` to `.env` and paste the URI into `DATABASE_URL`. URL-encode special characters in the database password. Keep `.env` private and out of Git.
3. Stop any old API process, then run `npm run server`. The API applies `server/schema.sql` on startup.
4. Run `npm run dev` in another terminal. Register a citizen account, and set the admin environment variables before starting the API if an administrator account is needed.

The previous SQLite files are not imported into Supabase. There are no demo accounts or sample reports. Configure a unique administrator account before exposing the service publicly, and set up database backups and monitoring in Supabase.

## Future Improvements

- Marker clustering on the map for dense areas
- Real-time updates via WebSockets once a backend exists
- Server-side pagination and search
- Push notifications (Web Push API)
- Multi-language UI (Hindi toggle is scaffolded in Settings)
- Automated end-to-end tests

---

Built as a frontend showcase project. Not affiliated with any government body.
