# Travel Planner — Design

**Status:** Draft for review
**Date:** 2026-04-29
**Author:** Haixin (with Claude)

## 1. Purpose

A small, opinionated travel-planning website tuned for **multi-city China trips** that the author and her partner can co-edit. Existing options fall short:

- **Generic planners** are cluttered and bad at multi-city structure.
- **Google Maps** has data gaps in China (missing restaurants/hotels).
- **Amap** has the data but is hostile to multi-day planning, sharing, and co-editing.

This app is a *personal-scale* tool, not a SaaS. It optimizes for two things existing apps fail at:
1. Seeing the whole multi-city trip at a glance.
2. Co-editing without account/login friction.

## 2. Scope (V1)

### In
- Create a trip (name + date range) and get a shareable URL with optional password.
- Co-editing: anyone with the URL + password can edit; updates propagate within ~1s.
- Cities-as-segments structure: `Beijing 4/30–5/3 → 🚄 → Shanghai 5/3–5/7 → ✈ → Chengdu …`.
- Per-city day view with **hybrid time layout**: timed items sort chronologically, untimed items sit below as drag-orderable.
- Three item types: **Activity**, **Lodging**, **Transit**.
- Each item has: name, optional time, optional location (lat/lng), optional cost, `booked` flag, optional notes/booking ref.
- **Ideas / wishlist**: items with no date (and optionally no city) live in a trip-level or city-level idea pool until promoted to a day.
- **Embedded map** (Leaflet + OpenStreetMap) showing all items with coordinates, filterable.
- **Documentation checklist** at trip level (visa, passport, eSIM, IC card, etc.) with sensible China defaults.
- **Cost rollup**: running total per city + for the whole trip.
- Fully responsive: desktop (≥1024px), tablet (640–1023px), phone (<640px).

### Out (deferred / explicit non-goals)
- User accounts, social features, profiles, public trip directory.
- Map autocomplete / place search APIs (Amap, Google Places). Locations are entered manually as name + optional lat/lng paste.
- Live cursors, presence indicators, conflict resolution beyond last-write-wins-per-field.
- Booking integrations (Trip.com, hotel APIs).
- Currency conversion (assume CNY default; allow free-text currency override per item).
- Native mobile apps (PWA install if it falls out for free, but no Capacitor/Expo).
- Public read-only "preview" links separate from edit links.

## 3. Architecture

### 3.1 Stack
| Layer | Choice |
|---|---|
| Framework | Vite + React 18 + TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| Data fetching/cache | TanStack Query v5 |
| Realtime | Supabase Realtime — Postgres change events |
| Backend | Supabase (Postgres + Realtime + RLS) |
| Map | Leaflet + react-leaflet, OpenStreetMap raster tiles (tile URL configurable to swap in Amap raster later) |
| Drag & drop | dnd-kit |
| Forms | Plain React state, Zod for validation |
| Hosting | Vercel (static SPA, env vars for Supabase keys) |
| Testing | Vitest + React Testing Library |

### 3.2 High-level shape
- Single-page app, client-rendered.
- Two routes: `/` (home: create or open a trip) and `/t/:slug` (trip view).
- All trip data lives in Supabase. The client uses TanStack Query as a cache and subscribes to Supabase Realtime for live updates.
- No server-side rendering, no Next.js. Vite SPA + Vercel static hosting.

### 3.3 Auth model
- **No user accounts.** Identity is "do you have the link + password."
- Each trip has a random URL slug (16 chars, base62, e.g. `/t/Kj4pQwR9aA2nLm7X`) generated on creation.
- Each trip optionally has a password. The plaintext password is **never** stored — only `password_hash`, computed server-side via `pgcrypto`'s `crypt(password, gen_salt('bf'))` (bcrypt).
- After the user enters a slug + password on the home screen (or follows a link), the client calls a Postgres RPC `unlock_trip(slug, password)` that returns a **trip access token** (a 32-byte hex string written to `trip_access_tokens` and returned to the client) on success. That token is sent as `Authorization: Bearer <token>` on every subsequent request.
- **All RLS policies on trip-related tables check the access token**, not Supabase's built-in `auth.uid()`. The `anon` Supabase role is the only role we use.
- Token is stored in `sessionStorage` per slug. Lost on browser close, by design — re-entering the password is the price of "no accounts."

### 3.4 Realtime
- The client subscribes to Postgres changes filtered by `trip_id` for `cities`, `items`, `checklist_items`.
- TanStack Query caches are invalidated on incoming change events; the affected queries refetch.
- Broadcast (vs. full Postgres replication) is used for ephemeral signals if needed later (typing indicators, presence) — not in V1.

## 4. Data model

```sql
-- trips
trips (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text UNIQUE NOT NULL,           -- 16-char base62
  name          text NOT NULL,
  start_date    date NOT NULL,
  end_date      date NOT NULL,
  password_hash text,                            -- nullable; null = no password
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
)

-- cities (segments of the trip)
cities (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  name        text NOT NULL,                    -- e.g. "Beijing 北京"
  start_date  date NOT NULL,
  end_date    date NOT NULL,
  sort_order  integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
)

-- items (activities, lodging, transit, ideas)
items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id       uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  city_id       uuid REFERENCES cities(id) ON DELETE SET NULL,  -- null = trip-level idea
  type          text NOT NULL CHECK (type IN ('activity','lodging','transit')),
  name          text NOT NULL,
  date          date,                            -- null = idea/wishlist
  start_time    time,                            -- null = untimed
  end_time      time,
  lat           double precision,
  lng           double precision,
  address       text,                            -- free text
  cost          numeric(10,2),
  currency      text NOT NULL DEFAULT 'CNY',
  booked        boolean NOT NULL DEFAULT false,
  booking_ref   text,                            -- confirmation #, train code, etc.
  notes         text,
  -- transit-specific (nullable for non-transit)
  transit_mode  text CHECK (transit_mode IN ('train','flight','bus','car','taxi','metro','walk','other')),
  from_city_id  uuid REFERENCES cities(id) ON DELETE SET NULL,
  to_city_id    uuid REFERENCES cities(id) ON DELETE SET NULL,
  sort_order    integer NOT NULL DEFAULT 0,      -- within (city_id, date) bucket
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
)

-- checklist
checklist_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  text        text NOT NULL,
  done        boolean NOT NULL DEFAULT false,
  category    text,                              -- e.g. 'documents','packing','before-leave'
  sort_order  integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
)

-- access tokens (for password-gated trips)
trip_access_tokens (
  token       text PRIMARY KEY,                  -- random 32-byte hex
  trip_id     uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,              -- e.g. now() + 30 days
  created_at  timestamptz NOT NULL DEFAULT now()
)
```

**Indexes:**
- `cities (trip_id, sort_order)`
- `items (trip_id, date, start_time)` for the day view
- `items (trip_id, city_id, date)` for per-city queries
- `items (trip_id) where date is null` for wishlist queries
- `checklist_items (trip_id, sort_order)`

**RLS policies** (all tables): a request can read/write rows for `trip_id = X` only if the request carries an `Authorization: Bearer <token>` header where `token` is a valid (unexpired) row in `trip_access_tokens` for that `trip_id`. For trips without a password, a "passwordless" token is issued on `unlock_trip(slug, null)`.

## 5. Key user flows

### 5.1 Create trip
1. Home screen: "Start a new trip" form — name, date range, optional password.
2. Submit calls `create_trip(name, start, end, password?)` RPC.
3. Server generates slug + (if password) hash, inserts row, issues access token, returns `{ slug, token }`.
4. Client stores token in `sessionStorage[slug]`, navigates to `/t/:slug`.
5. The browser URL is the share URL. If password was set, share is "this URL + this password (separately)".

### 5.2 Open existing trip
1. User navigates to `/t/:slug` (from a link).
2. Client checks `sessionStorage[slug]` for a token.
3. If absent or expired → password gate screen ("This trip is password-protected" or just a friendly "open" button if no password).
4. User enters password (or just clicks open). Client calls `unlock_trip(slug, password)`. On success, store token, render trip.
5. On failure: error message, retry.

### 5.3 Add a city
1. Click `+ Add city` in the pill rail / sidebar.
2. Inline form: name, date range (defaults to a sensible chunk of the remaining trip date range).
3. Submit → insert into `cities`, sort_order = max + 1.

### 5.4 Add an item to a day
1. In the day view, click `+ Add` under the day.
2. Form: name (required), type (activity default), time (optional), location (optional — free text + "paste coordinates" field), cost, booked toggle, notes.
3. Submit → insert into `items` with `city_id`, `date`, etc.

### 5.5 Add an idea (no day yet)
1. From the trip-level Ideas pill, click `+ Idea` → form like 5.4 but no `date` (and optionally no `city_id`).
2. Or: from a city's Ideas section at the bottom of the day list — sets `city_id` but leaves `date` null.
3. Idea appears in the appropriate Ideas section. On the map (with "Ideas only" filter), it shows as a distinct pin style (e.g. dashed border).

### 5.6 Schedule an idea
1. Tap an idea → context menu / button: "Schedule".
2. Pick a day (only days within the idea's city, or any trip day if no city). Optionally set time.
3. Item updates: `date` (and `city_id` if needed) set. Item disappears from Ideas, appears in the day.

### 5.7 Edit / delete
- Inline edit on click: each field becomes editable. Saves on blur (debounced 400ms).
- Delete: trash icon with single-step confirm.
- Drag-reorder: untimed items within a day. Timed items aren't draggable (they sort by time).

### 5.8 Map view
- Tab in the top nav.
- Full-screen Leaflet map showing pins for all `items` with non-null lat/lng for the current trip.
- Pin color encodes `city` (assigned palette per city, fallback gray for trip-level ideas).
- Pin shape encodes `type`: round = activity, square = lodging, triangle = transit.
- Idea pins have a dashed border.
- Filter chip strip at the top: `All` / `Scheduled` / `Ideas only` / a dropdown for `Day X` / a dropdown for `Type`.
- Click a pin → popup with name, day, time, cost; "Open in city" button jumps back to the day view.

### 5.9 Documentation checklist
- Tab in the top nav.
- Categorized list (Documents, Packing, Before leaving, Custom). Each item is text + checkbox.
- On trip create, we seed a default checklist for China:
  - **Documents:** Passport valid 6+ months, China visa or transit visa, copies of passport pages, travel insurance, vaccinations check
  - **Money:** WeChat Pay set up, Alipay set up, some CNY cash, backup card that works in China
  - **Connectivity:** eSIM or roaming plan, VPN installed and tested before flight
  - **Transit:** Train tickets booked, hotel bookings confirmed
  - **Packing:** Adapter (Type A/I), power bank under 100Wh
- User can add/edit/delete/reorder freely.

## 6. UI surfaces

### 6.1 Home `/`
- Centered card. Two stacked sections:
  - "Start a new trip" — name + date range + optional password → submit → goes to `/t/:slug`.
  - "Open existing trip" — slug or full URL paste field + (conditionally) password → submit → goes to `/t/:slug`.
- Tiny footer: "Your data lives in your browser session + a Supabase database. No accounts. Don't lose your link."

### 6.2 Trip view `/t/:slug`

**Layout: D (sidebar + main on desktop, pill rail + main on phone).**

**Top bar (all sizes):** trip name (editable on click), date range, total cost rollup.

**Top tab strip:** `Overview` · `Map` · `Checklist`.

**Overview tab:**
- **Desktop / tablet:** left sidebar with cities + transits + Ideas at top + "Add city" at bottom; main area shows the focused city's day view.
- **Phone:** horizontal scrollable pill rail with `💡 Ideas`, each city, each transit between cities, and `+ Add` at the end. Bottom nav with `Trip · Map · Docs`.
- **Per-city main view:** city header (name, date range, day count), then a list of day blocks. Each day block: date header, items in time order (timed first), then untimed items in custom order. At the bottom of the city's day list, a collapsible "Ideas for {City}" section.

**Map tab:** Leaflet map filling the viewport (minus top bars) + filter chip strip. On phone, the bottom nav stays visible.

**Checklist tab:** Category headers + items. `+ Add item` per category and `+ Add category` at the bottom.

### 6.3 Item edit modal / inline form
- Small fields are inline-editable on click.
- The "Add item" form is a modal (desktop) or full-screen sheet (phone).
- Fields: type, name, time (optional, with quick chips: morning/afternoon/evening), location (free-text address + "paste coordinates" mini-input that accepts `lat, lng` or a Google/Amap share URL we'll parse), cost + currency, booked toggle, booking ref, notes.

## 7. Visual language

- **Calm, restrained.** Off-white background (`#fcfcfc`), neutral grays for chrome, single accent color for actionables.
- **Per-city palette:** each city auto-assigned a soft color from a fixed palette (used for sidebar dot, map pin, day block accent). Up to ~8 colors; >8 cities cycles.
- **Booked = a small green "BOOKED" pill.** Unbooked = a quieter "plan" tag.
- **Typography:** system font stack. One sans family. Max 3 weights (400, 500, 600).
- **Density:** comfortable, not packed. Vacation, not a Bloomberg terminal.

## 8. Error handling & edge cases

- **Bad slug** (`/t/whatever-doesnt-exist`): friendly 404 — "We can't find that trip. Double-check the link."
- **Wrong password:** error message under the password input. We rely on Supabase's built-in API gateway rate limiting (no custom failed-attempt logic in V1).
- **Network down:** queries surface "offline" banner; mutations queue in TanStack Query and retry on reconnect.
- **Two people edit the same field at the same second:** last write wins. We accept this for V1; the realistic frequency is ~zero.
- **Realtime drops:** TanStack Query refetches on tab focus. We add a manual "refresh" button in the top bar as escape hatch.
- **Date range edits that orphan items:** if you shrink a city's date range and items fall outside, those items become "ideas" (their `date` is set to null with a small toast: "Item moved to Ideas because it fell outside the city dates").
- **Deleting a city:** items with that `city_id` move to trip-level ideas (city_id → null) rather than being deleted.
- **Coordinate paste parsing:** accept `34.123, 117.456`, `lat: …, lng: …`, full Google Maps share URLs (`https://maps.google.com/?q=34.1,117.4`), and Amap share URLs. Reject anything we can't parse with a clear error. (Best-effort; not exhaustive.)

## 9. Testing strategy

- **Unit tests (Vitest):** coordinate-paste parser, date arithmetic helpers (overlapping cities, day enumeration, item-falls-outside-city detection), cost rollup math, slug generator.
- **Component tests (RTL):** day view (hybrid sort order), pill rail (selected/scrolling), idea-promote flow, password gate.
- **Integration test (one-shot, against a local Supabase):** create trip → add city → add item → idea → promote — happy path end-to-end.
- **Manual smoke list** before each shippable build:
  - Create trip without password, share link in private window, verify second window can edit and changes appear within ~2s.
  - Same with password.
  - Phone width: pill rail scroll, bottom nav, item add sheet.
  - Map: ~20 pins, filter combinations.

## 10. Phasing

We ship in three increments. Each is a usable state.

### Phase 1 — Skeleton (V0.1)
**Goal:** create a trip, add cities and items, see them on a desktop screen.

- Vite + React + TS + Tailwind scaffold.
- Supabase project, schema migrations for `trips`, `cities`, `items`.
- Home `/` with "Start a trip" only (no "open existing" yet — paste the URL in the address bar).
- Trip view `/t/:slug` desktop layout (D), no responsive yet.
- Add/edit/delete city.
- Add/edit/delete item (activity / lodging only; transit deferred).
- No password, no realtime yet — read-on-load, manual refresh button.

### Phase 2 — Co-editing + responsive + remaining item types
- Password gate flow + `unlock_trip` + access tokens + RLS policies.
- Realtime subscriptions; remove the manual refresh button.
- Tablet + phone breakpoints; pill rail; bottom nav.
- Transit item type (with `from_city_id`/`to_city_id`).
- Booked flag, cost field.
- Inline edit on blur with debounce.

### Phase 3 — Map, checklist, ideas, polish
- Leaflet map view + per-city palette + filters.
- Coordinate paste parser.
- Idea pool (trip + city level), promote flow.
- Documentation checklist with China defaults.
- Cost rollup totals.
- Empty states, loading states, offline banner.
- Production deploy on Vercel.

## 11. Open questions (deferred until we hit them)

- Tile provider for production: stay on OSM, or look into Amap raster tile endpoints (and their ToS) once the app is otherwise complete?
- Should we add an export-to-JSON / "download my trip" affordance? (Probably yes for peace of mind — the trip URL is the only handle.)
- PWA install banner — does it fall out for free with Vite's PWA plugin?

These don't block V1.
