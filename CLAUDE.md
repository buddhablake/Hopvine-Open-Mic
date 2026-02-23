# Hopvine Open Mic — Claude Code Context

## Project Overview

A tablet-optimized web application for managing open mic night sign-ups at Hopvine pub. Performers sign up during a human-managed window, a lottery is triggered by admin to randomly assign the set list, the host can reorder before publishing, and a public results page goes live. Once published, the set list is immutable.

The full requirements are in `REQUIREMENTS.md`. Read it before making any decisions about architecture, schema, or UI.

---

## Tech Stack

- **Framework:** Next.js (App Router)
- **UI:** Radix Themes
- **Database / Real-time:** Convex
- **QR Code:** `qrcode.react`
- **Package Manager:** npm
- **Deployment:** Vercel

---

## Absolute Rules

These are non-negotiable and apply to every file you touch:

### No Custom CSS — Ever
- No `style={{}}` inline styles
- No `.module.css` files
- No additional `.css` files
- Do not modify `globals.css` beyond what Next.js scaffolds by default
- All layout, spacing, sizing, color, and typography must use Radix Themes component props exclusively (`size`, `color`, `variant`, `align`, `gap`, `p`, `m`, `radius`, etc.)
- Use Radix `Flex` with the `gap` prop to create spacing between sibling elements. Do not use margin props on individual components to create space between siblings — `Flex` with `gap` is the correct pattern for that. Padding on a component itself is fine.
- The **only** exception is `DraggableTable.tsx`, which may use minimal styling for drag state visuals (cursor, active row highlight) and nothing else

### Radix Themes Only
- Use Radix Themes components for all UI elements
- Wrap the root layout with `<Theme>` from `@radix-ui/themes`
- Import Radix styles in the root layout: `import '@radix-ui/themes/styles.css'`

### No Abstraction Over Convex
- All database interactions go through Convex queries, mutations, and HTTP actions defined in `/convex`
- Write Convex functions directly — no wrapper libraries, no abstraction layers on top

### No Auth Library
- Authentication is handled via a Convex HTTP action defined in `convex/http.ts`
- Session tokens are `crypto.randomUUID()` stored in the Convex `sessions` table
- Token validation happens in `middleware.ts` on every protected route request
- No third-party auth libraries

### No Next.js API Routes
- All data operations go directly through Convex functions called from the client
- Do not create any files under `/app/api/`
- The login endpoint is a Convex HTTP action defined in `convex/http.ts` — it is not a Next.js API route and does not live in `/app/api/`

### MVP Discipline
- Build only what is in `REQUIREMENTS.md`
- Do not add features, abstractions, error handling for impossible scenarios, or "nice to haves"
- Do not refactor code that wasn't part of the current task
- Do not add comments or docstrings to code you didn't change

---

## Project Structure

```
hopvine_open_mic/
├── app/
│   ├── layout.tsx           # Root layout with <Theme> wrapper
│   ├── page.tsx             # Performer sign-up screen (public)
│   ├── results/
│   │   └── page.tsx         # Public read-only results page (no nav)
│   ├── login/
│   │   └── page.tsx         # Login form
│   ├── admin/
│   │   └── page.tsx         # Admin screen (protected)
│   └── host/
│       └── page.tsx         # Host screen (protected)
├── components/
│   └── DraggableTable.tsx   # Reusable drag-and-drop table (uses dnd-kit)
├── middleware.ts             # Session cookie validation for protected routes
├── convex/
│   ├── schema.ts            # Convex schema
│   ├── events.ts            # Event queries and mutations
│   ├── signups.ts           # Signup queries and mutations
│   ├── setList.ts           # Set list queries and mutations
│   ├── sessions.ts          # Session queries and mutations
│   └── http.ts              # HTTP actions (login endpoint)
├── REQUIREMENTS.md          # Full product requirements — read before building
├── CLAUDE.md                # This file
└── .env.local               # Environment variables (never commit this)
```

---

## Environment Variables

```
CONVEX_DEPLOYMENT=
NEXT_PUBLIC_CONVEX_URL=
ADMIN_USERNAME=
ADMIN_PASSWORD=
NEXT_PUBLIC_RESULTS_URL=    # Placeholder until Vercel domain is known
```

---

## Convex Schema (Source of Truth)

```ts
// events: one active event at a time (most recently created)
events: {
  name: v.string(),
  status: v.union(
    v.literal("signup_open"),
    v.literal("lottery_pending"),
    v.literal("reorder_pending"),
    v.literal("live")
  ),
  createdAt: v.number(),
}

// signups: performers who entered the lottery
signups: {
  eventId: v.id("events"),
  performerName: v.string(),
  createdAt: v.number(),
}

// setList: generated after lottery is triggered
setList: {
  eventId: v.id("events"),
  signupId: v.id("signups"),
  performerName: v.string(),   // denormalized
  position: v.number(),        // 1–N within its list
  isSpillover: v.boolean(),
}

// sessions: auth tokens for protected routes
sessions: {
  token: v.string(),
  createdAt: v.number(),       // used to enforce 48hr expiry
}
```

---

## Event Status Flow

```
[No active event]
    → admin: "Open Sign-Ups" → creates new event
"signup_open"
    → admin: "Trigger Lottery" → assigns set list and spillover
"lottery_pending"
    → host: reorders (optional) → any reorder action transitions status
"reorder_pending"
    → host: "Go Live" → publishes set list
"live"  ← immutable, results page is now public
```

---

## Auth Flow

1. Staff visits `/login`, submits username + password
2. Form submits to the Convex HTTP action defined in `convex/http.ts` (registered at the `/api/login` path via Convex's HTTP router — this is not a Next.js API route)
3. Convex validates credentials against `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars
4. On success: generates token via `crypto.randomUUID()`, writes to `sessions` table, sets `httpOnly` cookie, redirects to `/admin`
5. On failure: returns 401, login page shows error
6. `middleware.ts` reads cookie on every request to `/admin` and `/host`, validates token exists in `sessions` and is less than 48 hours old, redirects to `/login` if invalid
7. Public routes (`/`, `/results`, `/login`) are excluded from middleware

---

## Key Implementation Notes

- **Active event:** Always the most recently created event by `createdAt`. Never store an "active" flag.
- **Results page is isolated:** `/results` has zero navigation — no links, no header nav, no footer. It is a dead-end page by design.
- **Real-time:** The results page and host page use Convex's `useQuery` hook which provides real-time updates automatically. No polling needed.
- **Set list immutability:** Once event status is `"live"`, the host screen replaces the drag-and-drop interface with a read-only view. No mutation should be callable on a live event's set list.
- **Lottery logic:** Randomly shuffle all signups, take the first 15 as the main set list (positions 1–15), remaining performers become the spillover pool with their own positions 1–M.
- **DraggableTable:** Use `dnd-kit` for drag-and-drop. It is a reusable component used for both the main set list and spillover pool on the host screen. Props: `rows: { id, position, performerName }[]` and `onReorder: (newRows) => void`.
- **Session expiry:** `Date.now() - session.createdAt < 48 * 60 * 60 * 1000`
- **Confirmation steps:** The following actions require a confirmation step before executing: "Open Sign-Ups", "Trigger Lottery", "Go Live". Use a Radix `AlertDialog` component for this.

---

## Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run Convex dev server (required alongside npm run dev)
npx convex dev

# Build for production
npm run build

# Deploy to Vercel
vercel --prod
```

---

## Do Not

- Do not use `localStorage` or `sessionStorage`
- Do not add a logout button or logout flow
- Do not implement time-based automatic opening or closing of sign-ups
- Do not allow moving performers between the main set list and spillover pool
- Do not allow editing or re-ordering the set list after status is `"live"`
- Do not add analytics, reporting, or any features not in `REQUIREMENTS.md`
- Do not create more than one active event at a time
- Do not commit `.env.local`
