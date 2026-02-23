# Hopvine Open Mic Night — Requirements Document

## Overview

A tablet-optimized web application for managing open mic night sign-ups at Hopvine pub. Performers sign up during a human-managed window, a lottery is triggered by admin to randomly select and order the set list, the host reorders if desired before publishing, and a public read-only results page goes live for performers to check their spot. Once published, the set list is immutable.

This is an MVP. Build only what is described here.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router) |
| UI | Radix Themes — components and built-in props only. No custom CSS of any kind: no inline styles, no CSS modules, no CSS files. All layout, spacing, sizing, color, and typography via Radix Themes component props exclusively. Use Radix `Flex` with the `gap` prop to create spacing between sibling elements — do not use margin props on individual components for sibling spacing. Padding on a component itself is fine. |
| Database / Real-time | Convex |
| Auth | Convex HTTP actions + Next.js middleware |
| QR Code | `qrcode.react` |
| Deployment | Vercel (free tier) |

---

## Environment Variables

```
CONVEX_DEPLOYMENT=
NEXT_PUBLIC_CONVEX_URL=
ADMIN_USERNAME=
ADMIN_PASSWORD=
NEXT_PUBLIC_RESULTS_URL=   # Full URL to the public results page, e.g. https://hopvine.vercel.app/results
```

---

## Authentication

### Overview

A single shared username and password protects all non-public routes. Credentials are stored in environment variables. Auth is handled entirely within Convex via HTTP actions — no Next.js API routes are needed.

On successful login, a session token is generated, stored in Convex, and set as an `httpOnly` cookie. The cookie persists for 48 hours. If bar staff close the browser or tab, they are automatically logged back in when they return — no re-entry required — as long as the session has not expired.

### Session token

- Generated using `crypto.randomUUID()` at login time
- Stored in the Convex `sessions` table with a `createdAt` timestamp
- Set as an `httpOnly` cookie with a 48-hour expiry
- Validated on every protected route request via Next.js `middleware.ts`
- A session is valid if the token exists in the `sessions` table and `Date.now() - createdAt < 48 * 60 * 60 * 1000`

### Login flow

1. Staff navigates to `/login`
2. Submits username and password
3. Form submits to the Convex HTTP action defined in `convex/http.ts` (registered via Convex's HTTP router — this is not a Next.js API route)
4. Convex HTTP action validates credentials against `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars
5. On success: generates a token, writes it to the `sessions` table, sets an `httpOnly` cookie containing the token, returns a redirect to `/admin`
6. On failure: returns a 401 and the login page displays an error message

### Route protection

`middleware.ts` runs on every request to `/admin` and `/host`. It reads the session cookie, calls a Convex query to validate the token, and either allows the request through or redirects to `/login`.

The public routes `/`, `/results`, and `/login` are explicitly excluded from middleware.

### No logout required

A logout UI is out of scope for the MVP. Sessions expire naturally after 48 hours.

---

## Convex Data Model

### `events` table

| Field | Type | Notes |
|---|---|---|
| `name` | string | e.g. "Open Mic — Feb 27, 2026" |
| `status` | string | `"signup_open"` \| `"lottery_pending"` \| `"reorder_pending"` \| `"live"` |
| `createdAt` | number | `Date.now()` |

Only one event is active at any time. "Active" means the most recently created event. All queries for signups, lottery results, and set list reference this event.

### `signups` table

| Field | Type | Notes |
|---|---|---|
| `eventId` | Convex ID | Reference to `events` |
| `performerName` | string | Stage name or full name — single field, performer's choice |
| `createdAt` | number | `Date.now()` |

No slot number is assigned at sign-up time.

### `setList` table

| Field | Type | Notes |
|---|---|---|
| `eventId` | Convex ID | Reference to `events` |
| `signupId` | Convex ID | Reference to `signups` |
| `performerName` | string | Denormalized for read convenience |
| `position` | number | 1–N within its respective list |
| `isSpillover` | boolean | `false` for main set list, `true` for spillover pool |

### `sessions` table

| Field | Type | Notes |
|---|---|---|
| `token` | string | `crypto.randomUUID()` generated at login |
| `createdAt` | number | `Date.now()` |

No user ID is needed — there is only one shared account.

---

## Application Structure

```
/app
  /page.tsx                  -- Performer-facing sign-up screen (public, tablet)
  /results/page.tsx          -- Public read-only set list (no nav, no auth)
  /login/page.tsx            -- Login form for protected routes
  /host/page.tsx             -- Host: reorder set list, publish (protected)
  /admin/page.tsx            -- Admin: trigger lottery, open sign-ups (protected)
/components
  /DraggableTable.tsx        -- Reusable drag-and-drop reorderable table component
/convex
  /schema.ts                 -- Convex schema definition
  /events.ts                 -- Queries and mutations for events
  /signups.ts                -- Queries and mutations for signups
  /setList.ts                -- Queries and mutations for set list
  /sessions.ts               -- Queries and mutations for sessions
  /http.ts                   -- Convex HTTP actions (login endpoint)
middleware.ts                -- Project root — validates session cookie on protected routes
```

---

## Pages

### 1. Sign-Up Screen (`/`)

**Who uses it:** Performers. Runs on the pub tablet all evening.

**Access:** Public. No authentication.

**Behavior:**

- Displays the Hopvine logo at the top of the page. Use a placeholder image — final asset to be provided and swapped in later.
- Displays the active event name.
- Shows a single text input labeled "Your name or stage name" and a "Sign Me Up" submit button.
- The name field is required. No other fields.
- On submit, write the performer's name to the `signups` table for the active event via a Convex mutation.
- On success, a modal appears containing:
  - A QR code generated by `qrcode.react` encoding the value of `NEXT_PUBLIC_RESULTS_URL`
  - Heading: "You're in the lottery!"
  - Body: "The set list will be announced by your host around 7:45. Scan this code or visit the link to see if you made the cut — and stick around either way, because the spillover list fills in as the night goes on."
  - A "Done" button
- When the user taps "Done," the modal closes and the form resets for the next performer.
- If no active event exists, or the active event status is not `"signup_open"`, replace the form with: "Sign-ups are closed for tonight. Check the results page to see the set list." No form is shown.

---

### 2. Public Results Page (`/results`)

**Who uses it:** Performers checking their spot on their personal phone via QR code.

**Access:** Public. No authentication. No navigation elements of any kind — no header links, no nav bar, no footer links. This page is intentionally isolated.

**Real-time:** Uses Convex's real-time `useQuery` hook. Updates automatically when the host publishes — no manual refresh needed.

**States:**

**Status `signup_open`:**
- Hopvine logo (placeholder)
- Heading: "Open Mic Sign-Ups Are Open"
- Body: "We're doing a lottery tonight. Sign up at the bar, then come back here when your host announces the set list is live — usually around 7:45."

**Status `lottery_pending` or `reorder_pending`:**
- Hopvine logo (placeholder)
- Heading: "The Lottery Is Happening"
- Body: "Your host is putting the finishing touches on tonight's set list. Stay close — it'll be live any minute."

**Status `live`:**
- Hopvine logo (placeholder)
- Heading: "Tonight's Set List"
- Main set list as a numbered table: position and performer name, ordered 1–N.
- If a spillover pool exists, display it below under the heading "Spillover Pool" with the note: "If time allows, your host will work through this list in order."
- Spillover pool displayed as a separately numbered list.

---

### 3. Admin Screen (`/admin`)

**Who uses it:** Bartenders and Justin. Protected route.

**Access:** Requires a valid session cookie. Unauthenticated requests redirect to `/login`.

**Features:**

**Current event status panel:**
- Displays event name, current status, and total sign-up count.

**"Open Sign-Ups" button:**
- Creates a new event with status `"signup_open"` and an auto-generated name from the current date (e.g., "Open Mic — Feb 27, 2026").
- The previous event is left as-is in the database.
- Requires a confirmation step before executing, as this replaces the active event.

**"Trigger Lottery" button:**
- Only shown when active event status is `"signup_open"`.
- Randomly selects up to 15 performers from the signups pool (or all of them if fewer than 15 signed up).
- Shuffles the selected performers to assign positions 1–N.
- Remaining performers are placed in a separately shuffled spillover pool with their own positions 1–M.
- Writes all results to the `setList` table.
- Updates event status to `"lottery_pending"`.
- Does NOT publish. The results page does not yet show the set list.
- Requires a confirmation step before executing.

**Sign-up list:**
- Read-only list of all performers who signed up for the active event, in sign-up order (`createdAt` ascending). Displays name and time only.

---

### 4. Host Screen (`/host`)

**Who uses it:** Justin (the host/emcee). Protected route.

**Access:** Requires a valid session cookie. Unauthenticated requests redirect to `/login`.

**Features:**

**Set list reorder panel:**
- Only available when event status is `"lottery_pending"` or `"reorder_pending"`.
- Displays the main set list and the spillover pool as two separate `DraggableTable` instances, each clearly labeled.
- Host can drag and drop rows within each list to reorder. Position numbers update automatically to reflect the new order (1, 2, 3... from top to bottom).
- Any reorder action updates the `setList` table in Convex and sets event status to `"reorder_pending"` if not already.

**"Go Live" button:**
- Sets event status to `"live"`, which causes the results page to display the set list in real time for all connected performers.
- Once live, the set list is immutable. The drag-and-drop interface is replaced with a read-only view of the published list.
- Requires a confirmation step before executing.

---

## DraggableTable Component (`/components/DraggableTable.tsx`)

A reusable component used on the host screen for both the main set list and spillover pool.

**Props:**
- `rows` — array of `{ id: string, position: number, performerName: string }`
- `onReorder` — callback fired with the new ordered array when a drag is completed

**Behavior:**
- Each row displays its current position number and performer name.
- Rows are draggable. On drop, position numbers reassign sequentially based on new order.
- Use `dnd-kit` for drag-and-drop implementation.
- This component is the single acceptable exception to the no-custom-CSS rule. Minimal styling for drag state (e.g., dragging cursor, active row highlight) is permitted and should be kept as minimal as possible.

---

## Event Status Flow

```
[No active event]
    → admin clicks "Open Sign-Ups"
"signup_open"
    → admin clicks "Trigger Lottery"
"lottery_pending"
    → host reorders (optional)
"reorder_pending"
    → host clicks "Go Live"
"live"  ← immutable, set list is public
```

---

## Convex Functions

| Function | Type | Description |
|---|---|---|
| `createEvent` | mutation | Creates a new event with status `signup_open` |
| `getActiveEvent` | query | Returns the most recently created event |
| `submitSignup` | mutation | Adds a performer to signups for the active event |
| `getSignups` | query | Returns all signups for the active event, ordered by `createdAt` |
| `triggerLottery` | mutation | Shuffles signups, writes set list and spillover, sets status to `lottery_pending` |
| `getSetList` | query | Returns set list and spillover for the active event |
| `reorderSetList` | mutation | Updates position values for main set list or spillover pool |
| `publishSetList` | mutation | Sets event status to `live` |
| `validateSession` | query | Checks that a token exists in `sessions` and is within 48 hours |
| `login` | HTTP action (in `convex/http.ts`) | Validates credentials, creates session token, sets `httpOnly` cookie |

All queries on the results page and host page use Convex's real-time `useQuery` hook.

---

## Out of Scope for MVP

- Moving performers between the main set list and spillover pool
- Time-based automatic opening or closing of sign-ups
- Per-user accounts or role-based access control
- SMS or email notifications
- Editing or deleting individual sign-ups after submission
- Editing or re-ordering the set list after it has been published
- A logout button
- Analytics or historical reporting
