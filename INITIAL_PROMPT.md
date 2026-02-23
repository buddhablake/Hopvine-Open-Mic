# Hopvine Open Mic — Initial Build Prompt

## Before You Write a Single Line of Code

Read both of these files in full before doing anything else:

- `REQUIREMENTS.md` — the complete product spec
- `CLAUDE.md` — your non-negotiable rules, schema, and constraints

Do not begin implementation until you have read both. If anything is ambiguous after reading them, ask before proceeding.

---

## What We Are Building

A tablet-optimized web app for Hopvine pub's open mic night. Performers sign up during a human-managed window, a lottery randomly assigns the set list, the host can reorder before publishing, and a public results page goes live. Once published, the set list is immutable.

This is an MVP. Scope is fixed. Do not introduce features, abstractions, or improvements beyond what is in `REQUIREMENTS.md`.

---

## Your Task

Scaffold and implement the complete application in the order defined below. Work through each phase sequentially. Do not begin the next phase until the current one is complete and verified.

---

## Phase 1 — Project Setup

1. Initialize a new Next.js project (App Router, TypeScript) in the current directory
2. Install all dependencies:
   - `@radix-ui/themes`
   - `convex`
   - `qrcode.react`
   - `dnd-kit` (specifically `@dnd-kit/core` and `@dnd-kit/sortable`)
3. Initialize Convex with `npx convex dev` and confirm the `/convex` directory is scaffolded
4. Create `.env.local` with all variables from `REQUIREMENTS.md` left blank — do not populate values
5. Configure the root `app/layout.tsx` with the Radix `<Theme>` wrapper and import `@radix-ui/themes/styles.css`

**Stop here.** Confirm the dev server starts cleanly with `npm run dev` before moving on.

---

## Phase 2 — Convex Schema and Functions

Implement the complete Convex backend before building any UI. The schema in `CLAUDE.md` is the source of truth.

1. Write `convex/schema.ts` — all four tables: `events`, `signups`, `setList`, `sessions`
2. Write all queries and mutations in `convex/events.ts`, `convex/signups.ts`, `convex/setList.ts`, `convex/sessions.ts`
3. Write the HTTP action in `convex/http.ts` — the login endpoint
4. Confirm all functions deploy cleanly via `npx convex dev` with no errors

**Stop here.** Verify the schema and functions are live in the Convex dashboard before moving on.

---

## Phase 3 — Authentication

1. Implement `middleware.ts` at the project root — protects `/admin` and `/host`, excludes `/`, `/results`, and `/login`
2. Build `app/login/page.tsx` — username/password form that submits to the Convex HTTP login action, sets the session cookie on success, redirects to `/admin`, displays an error on failure

**Stop here.** Manually verify that:
- Visiting `/admin` unauthenticated redirects to `/login`
- A correct login sets the cookie and redirects to `/admin`
- An incorrect login shows an error and stays on `/login`
- The session cookie persists across browser tab close and reopen

---

## Phase 4 — Sign-Up Screen

Build `app/page.tsx` — the performer-facing tablet screen.

- Hopvine logo placeholder
- Active event name
- Single name input + "Sign Me Up" button
- On success: Radix `Dialog` modal with QR code (`qrcode.react` encoding `NEXT_PUBLIC_RESULTS_URL`), confirmation copy, and "Done" button that resets the form
- Closed/no event state: display the closed message, no form

**Stop here.** Manually verify the full sign-up flow end to end, including the modal and form reset.

---

## Phase 5 — Admin Screen

Build `app/admin/page.tsx`.

- Current event status panel (name, status, sign-up count)
- "Open Sign-Ups" button with Radix `AlertDialog` confirmation — creates a new event
- "Trigger Lottery" button with Radix `AlertDialog` confirmation — only shown when status is `signup_open`
- Read-only sign-up list ordered by `createdAt` ascending

**Stop here.** Manually verify:
- Opening sign-ups creates a new event and updates the status panel
- Triggering the lottery writes to the `setList` table and transitions status to `lottery_pending`
- The results page does not yet show the set list after lottery is triggered

---

## Phase 6 — Host Screen and DraggableTable

1. Build `components/DraggableTable.tsx` — reusable `dnd-kit` drag-and-drop table. Props: `rows: { id, position, performerName }[]` and `onReorder: (newRows) => void`. Position numbers reassign sequentially on drop. This is the only file permitted to use minimal non-Radix styling for drag state visuals.
2. Build `app/host/page.tsx`:
   - Two `DraggableTable` instances — main set list and spillover pool, each clearly labeled
   - Only shown when status is `lottery_pending` or `reorder_pending`
   - Reordering updates Convex and transitions status to `reorder_pending`
   - "Go Live" button with Radix `AlertDialog` confirmation — sets status to `live`
   - Once live: replace drag-and-drop with a read-only view of the published list

**Stop here.** Manually verify:
- Drag-and-drop reorders correctly and persists to Convex
- "Go Live" transitions status and locks the interface to read-only

---

## Phase 7 — Public Results Page

Build `app/results/page.tsx`.

- No navigation of any kind — no header links, no footer, no way to reach any other page
- Hopvine logo placeholder
- Uses Convex `useQuery` for real-time updates — no polling
- Three states driven by event status: `signup_open`, `lottery_pending`/`reorder_pending`, and `live`
- When live: main set list as a numbered table, spillover pool below it if it exists

**Stop here.** Manually verify:
- The page updates in real time when the host clicks "Go Live" — open it on a second device or tab to confirm
- There are zero navigation elements on the page

---

## Phase 8 — Final Review

Before declaring the build complete:

1. Re-read `CLAUDE.md` and confirm every rule has been followed
2. Check every page for any custom CSS — inline styles, `.module.css` imports, or modifications to `globals.css`. Remove any that exist.
3. Check every page for margin props used for sibling spacing — replace with Radix `Flex` and `gap`
4. Confirm `middleware.ts` is at the project root, not inside `/app`
5. Confirm there are no files under `/app/api/`
6. Run `npm run build` and resolve any type errors or build failures

---

## Constraints Summary (Do Not Forget)

- No custom CSS except minimal drag state in `DraggableTable.tsx`
- Use Radix `Flex` with `gap` for spacing between siblings — not margin props
- No Next.js API routes — all data goes through Convex
- No abstraction layers over Convex functions
- No auth library — session tokens only, validated in `middleware.ts`
- No `localStorage` or `sessionStorage`
- Active event = most recently created by `createdAt` — no `isActive` flag
- Set list is immutable once status is `live` — no mutations callable after that point
- MVP scope only — if it is not in `REQUIREMENTS.md`, do not build it
