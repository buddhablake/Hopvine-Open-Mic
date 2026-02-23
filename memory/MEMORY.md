# Hopvine Open Mic — Project Memory

## Status
All 8 phases complete. Production build passes. Not yet deployed to Vercel.

## Key Files
- `convex/schema.ts` — source of truth for DB schema (4 tables)
- `convex/http.ts` — POST /api/login HTTP action (Convex HTTP router, not Next.js API route)
- `middleware.ts` — at project root (not inside /app), validates session cookie via Convex HTTP query API
- `next.config.ts` — rewrites /api/login → NEXT_PUBLIC_CONVEX_SITE_URL/api/login (critical for cookie domain)
- `components/DraggableTable.tsx` — only file allowed minimal custom CSS (drag state only)
- `components/ConvexClientProvider.tsx` — ConvexReactClient setup, wraps Theme in layout.tsx

## Convex Deployment
- Project: hopvine-open-mic (team: blake-c-douglass)
- Cloud URL: https://fabulous-poodle-527.convex.cloud
- Site URL: https://fabulous-poodle-527.convex.site
- Run both `npm run dev` AND `npx convex dev` during development

## Auth Architecture
The login cookie domain problem is solved via a Next.js rewrite:
- Login form POSTs to /api/login (same origin)
- next.config.ts rewrites it to convex.site/api/login transparently
- Convex sets httpOnly cookie — browser applies it to the Next.js domain (not convex.site)
- middleware.ts calls Convex HTTP query API (fetch to /api/query) to validate token
- ADMIN_USERNAME / ADMIN_PASSWORD must be set in Convex dashboard env vars (not just .env.local)

## Env Vars
- NEXT_PUBLIC_RESULTS_URL is still blank — fill in once Vercel domain is known
- All others populated in .env.local and Convex dashboard

## Rules (never violate)
- No custom CSS anywhere except DraggableTable.tsx drag state
- No margin props for sibling spacing — use Flex + gap
- No /app/api/ files
- No auth library
- No localStorage/sessionStorage
- Active event = most recently created by createdAt
- Set list immutable once status is "live"
