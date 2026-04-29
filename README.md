# Travel Planner

A small co-edited multi-city trip planner. See `docs/superpowers/specs/2026-04-29-travel-planner-design.md` for the design.

## Phase 1 setup

1. Create a Supabase project at <https://supabase.com>.
2. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Apply `supabase/migrations/20260429000000_phase1_schema.sql` via the Supabase SQL editor.
4. `npm install`.
5. `npm run dev`.

## Scripts

- `npm run dev` — Vite dev server.
- `npm test` — run Vitest suite once.
- `npm run test:watch` — watch mode.
- `npm run build` — production build.

## What works in Phase 1

- Create a trip on `/`, get a private URL `/t/<slug>`.
- Add / edit / delete cities (each with its own date range).
- Add / edit / delete activity and lodging items per day.
- Manual refresh button on the trip page.

## Not yet (deferred to later phases)

- Password gate, realtime co-editing, mobile responsive, transit items, booked flag, cost rollup, map, ideas/wishlist, checklist.
