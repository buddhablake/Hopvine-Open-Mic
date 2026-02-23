# Hopvine Open Mic — Session Handoff

## Read First

Before doing anything, read these two files in full:
- `REQUIREMENTS.md` — the complete product spec
- `CLAUDE.md` — non-negotiable rules, schema, and constraints

This file documents where we are, what decisions were made and why, and what still needs doing.

---

## Project Status

**The application is feature-complete and builds cleanly.** All 8 phases from `INITIAL_PROMPT.md` are done. The app has not yet been deployed to Vercel — that is the next major task.

---

## What Has Been Built

| Phase | Status | Notes |
|---|---|---|
| Next.js scaffold + dependencies | ✅ | Next.js 15.5.12, App Router, TypeScript |
| Convex schema + all backend functions | ✅ | Cloud deployment: `fabulous-poodle-527` |
| Authentication + middleware | ✅ | See auth architecture notes below |
| Sign-up screen (`/`) | ✅ | Tablet-optimised, vertically centred |
| Admin screen (`/admin`) | ✅ | Includes danger zone with DELETE confirmation |
| Host screen (`/host`) | ✅ | Drag-and-drop via dnd-kit |
| Public results page (`/results`) | ✅ | Real-time via Convex useQuery, no nav |
| Final review + production build | ✅ | `npm run build` passes cleanly |
| Dark mode + jade accent | ✅ | Set on `<Theme>` in `app/layout.tsx` |
| Hopvine logo | ✅ | Downloaded to `public/hopvine-logo.png` |
| Data reset (danger zone) | ✅ | Clears signups + setList, keeps events + sessions |
| Dev seed tool | ✅ | 20 fake performers, dev-only, NODE_ENV gated |

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15.5.12 (App Router, TypeScript) |
| UI | Radix Themes — dark mode, jade accent |
| Database / Real-time | Convex (cloud deployment) |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` |
| QR Code | `qrcode.react` |
| Package manager | npm |
| Deployment target | Vercel |

---

## Key Architectural Decisions

### Auth / Cookie Domain Problem
The Convex HTTP action lives on `convex.site`, but the httpOnly session cookie must be set on the Next.js app domain for `middleware.ts` to read it. This is solved with a **Next.js rewrite** in `next.config.ts`:

```ts
rewrites: [{ source: "/api/login", destination: `${NEXT_PUBLIC_CONVEX_SITE_URL}/api/login` }]
```

The login form POSTs to `/api/login` on the Next.js domain. Next.js transparently proxies it to Convex. The browser sees the response as coming from the app domain, so the cookie is set correctly. This is not a Next.js API route — no files under `/app/api/`.

### Middleware Session Validation
`middleware.ts` (at the project root, not inside `/app/`) validates sessions by calling the Convex HTTP query API directly via `fetch`:
```
POST ${NEXT_PUBLIC_CONVEX_URL}/api/query
{ path: "sessions:validateSession", args: { token }, format: "json" }
```

### Active Event
Always the most recently created event by `createdAt`. No `isActive` flag. All queries use `.order("desc").first()`.

### Dev Seed Tool
Gated by `process.env.NODE_ENV === "development"` on the frontend (build-time eliminated in production) AND by `process.env.SEED_ENABLED === "true"` in the Convex mutation (set only in the dev Convex deployment). Button appears at the bottom of the sign-up page (`/`) in dev only.

### Data Reset (Danger Zone)
Lives on `/admin` at the bottom, separated by a `<Separator>` and wrapped in a red-themed `<Card>`. Requires typing `DELETE` in a `Dialog` input before the confirm button activates. Deletes all `signups` and `setList` rows across all events. Keeps `events` and `sessions`.

---

## File Structure

```
/
├── app/
│   ├── layout.tsx           # Root layout — Theme (dark, jade) + ConvexClientProvider
│   ├── page.tsx             # Performer sign-up screen (public, tablet)
│   ├── results/page.tsx     # Public results page (no nav, real-time)
│   ├── login/page.tsx       # Staff login form
│   ├── admin/page.tsx       # Admin screen (protected)
│   └── host/page.tsx        # Host screen (protected)
├── components/
│   ├── ConvexClientProvider.tsx  # ConvexReactClient setup ("use client" wrapper)
│   └── DraggableTable.tsx        # dnd-kit sortable table (only file with custom CSS)
├── convex/
│   ├── schema.ts            # Source of truth for all 4 tables
│   ├── events.ts            # getActiveEvent, createEvent, updateEventStatus
│   ├── signups.ts           # getSignups, submitSignup, clearAllEventData
│   ├── setList.ts           # getSetList, triggerLottery, reorderSetList, publishSetList
│   ├── sessions.ts          # validateSession (query), createSession (internalMutation)
│   ├── http.ts              # POST /api/login HTTP action
│   └── seed.ts              # seedDatabase mutation (dev only, guarded by SEED_ENABLED)
├── middleware.ts             # Project root — validates session cookie on /admin and /host
├── next.config.ts            # Rewrites /api/login → Convex HTTP action
├── public/
│   └── hopvine-logo.png     # Downloaded from hopvinepub.com (439×226, RGBA)
└── .env.local               # See environment variables section below
```

---

## Environment Variables

### `.env.local` (current dev values)
```
CONVEX_DEPLOYMENT=dev:fabulous-poodle-527
NEXT_PUBLIC_CONVEX_URL=https://fabulous-poodle-527.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://fabulous-poodle-527.convex.site
ADMIN_USERNAME=<set by user>
ADMIN_PASSWORD=<set by user>
NEXT_PUBLIC_RESULTS_URL=http://localhost:3000/results
```

### Convex Dev Deployment Dashboard (already configured)
- `ADMIN_USERNAME` ✅
- `ADMIN_PASSWORD` ✅
- `SEED_ENABLED=true` ✅

### Convex Prod Deployment Dashboard (to be configured at deploy time)
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- Do NOT add `SEED_ENABLED`

### Vercel (to be configured at deploy time)
- `CONVEX_DEPLOYMENT` (production value — different from dev)
- `NEXT_PUBLIC_CONVEX_URL` (production value)
- `NEXT_PUBLIC_CONVEX_SITE_URL` (production value)
- `NEXT_PUBLIC_RESULTS_URL` (set after first deploy — see deployment steps)
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` are NOT needed in Vercel (only used by Convex functions)

---

## Development Commands

```bash
# Both of these must run simultaneously during development
npm run dev
npx convex dev

# Type-check
npx tsc --noEmit

# Production build check
npm run build
```

---

## Production Deployment Steps

**Do these in order:**

**1. Initialise git and push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
```
Create a repo on GitHub and push. `.env.local` is in `.gitignore` — credentials are safe.

**2. Deploy Convex to production**
```bash
npx convex deploy
```
This creates a separate production Convex deployment with its own database and its own URL. Note the output — you'll get new values for `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL`. These are different from the dev values.

Then in **Convex dashboard → production deployment → Settings → Environment Variables**, add:
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

Do NOT add `SEED_ENABLED`.

**3. Connect repo to Vercel and set environment variables**

Connect the GitHub repo to Vercel (dashboard or `vercel` CLI). Before deploying, set these in Vercel project settings:

| Variable | Where to get it |
|---|---|
| `CONVEX_DEPLOYMENT` | Output from `npx convex deploy` |
| `NEXT_PUBLIC_CONVEX_URL` | Output from `npx convex deploy` |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | Convex dashboard → production deployment URL, swap `.cloud` for `.site` |
| `NEXT_PUBLIC_RESULTS_URL` | Leave blank for now |

**4. First production deploy**
```bash
vercel --prod
```
Note the URL Vercel assigns (e.g. `https://hopvine-open-mic.vercel.app`).

**5. Set `NEXT_PUBLIC_RESULTS_URL` and redeploy**

In Vercel project settings → Environment Variables:
```
NEXT_PUBLIC_RESULTS_URL = https://your-vercel-url.vercel.app/results
```
This is baked into the QR code at build time, so it must be correct before the first real event.

```bash
vercel --prod
```

**6. Update `.env.local`**

Update `NEXT_PUBLIC_RESULTS_URL` locally to the production URL so QR codes are correct when testing locally.

---

## Absolute Rules (from CLAUDE.md — never violate)

- No custom CSS anywhere except `DraggableTable.tsx` (drag state visuals only)
- No margin props for sibling spacing — use `Flex` with `gap`
- No files under `/app/api/`
- No Next.js API routes — all data through Convex
- No auth library — session tokens only
- No `localStorage` or `sessionStorage`
- Active event = most recently created by `createdAt` — no `isActive` flag
- Set list is immutable once status is `"live"`

---

## Known Considerations

- The `DraggableTable` component manages internal state to avoid flicker on reorder (uses `useEffect` to sync with Convex). This is intentional.
- The Convex `seed.ts` mutation will exist in the production Convex deployment (Convex deploys all functions), but it's protected by the `SEED_ENABLED` env var check and will throw if called without it.
- `NEXT_PUBLIC_RESULTS_URL` is the chicken-and-egg variable — you need a Vercel URL before you can set it, which means one deploy before the QR codes are fully functional.
- If a custom domain is added to Vercel, set `NEXT_PUBLIC_RESULTS_URL` to the custom domain from the start and skip the two-deploy sequence.
