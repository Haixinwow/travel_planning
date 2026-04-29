# Travel Planner — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the skeleton of the travel planner — Vite + React + TS scaffold, Supabase schema, and a working desktop UI for creating a trip, adding cities, and adding items (activities + lodging only). No password, no realtime, no map yet.

**Architecture:** Single-page Vite + React app talking directly to Supabase via the `@supabase/supabase-js` client. Postgres holds `trips`, `cities`, `items`. TanStack Query manages cache + refetches. React Router has two routes: `/` and `/t/:slug`. Phase 1 keeps Row-Level Security permissive (`USING true`) — password gating arrives in Phase 2.

**Tech Stack:** Vite, React 18, TypeScript 5, Tailwind CSS 3, React Router v6, TanStack Query v5, `@supabase/supabase-js` v2, Zod, dnd-kit (deferred to a later task), Vitest, React Testing Library.

**Deferred to later phases:** transit items, booked flag, cost rollups, password gate, Supabase Realtime, responsive (tablet/phone) styling, map view, ideas/wishlist UI, documentation checklist.

---

## File Structure

```
travel_planning/
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── .env.example
├── .env.local                                 (gitignored, you create)
├── supabase/
│   └── migrations/
│       └── 20260429000000_phase1_schema.sql
├── tests/
│   └── setup.ts
└── src/
    ├── main.tsx                                React entry, providers
    ├── App.tsx                                 Router
    ├── index.css                               Tailwind directives
    ├── lib/
    │   ├── supabase.ts                         Supabase client singleton
    │   ├── slug.ts                             16-char base62 slug generator
    │   ├── dates.ts                            enumerateDays, isWithinRange helpers
    │   └── types.ts                            Trip, City, Item, ItemType types
    ├── api/
    │   ├── trips.ts                            createTrip, getTripBySlug
    │   ├── cities.ts                           list/create/update/delete city
    │   └── items.ts                            list/create/update/delete item
    ├── hooks/
    │   ├── useTrip.ts
    │   ├── useCities.ts
    │   └── useItems.ts
    ├── pages/
    │   ├── HomePage.tsx                        "/" — create-trip form
    │   └── TripPage.tsx                        "/t/:slug" — desktop layout D
    └── components/
        ├── TopBar.tsx                          trip name + dates + refresh
        ├── Tabs.tsx                            Overview / Map (disabled) / Checklist (disabled)
        ├── Sidebar.tsx                         city list + add-city
        ├── CityRow.tsx                         one city in the sidebar
        ├── AddCityForm.tsx                     inline add-city form
        ├── DayList.tsx                         all day blocks for the selected city
        ├── DayBlock.tsx                        one day's header + items + add-item button
        ├── ItemRow.tsx                         one item with inline edit + delete
        └── AddItemModal.tsx                    modal form for new items
```

Each file has a single responsibility. API modules contain only Supabase calls and return typed rows. Hooks wrap API calls in TanStack Query and own cache keys. Components contain only rendering + user input handling and call hooks.

---

## Task 1: Initialize Vite + React + TypeScript project

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

- [ ] **Step 1: Scaffold via Vite**

The repo currently contains only `README.md`, `.gitignore`, and `docs/`. Run the scaffold from `/tmp` and copy files in to avoid Vite's "directory not empty" prompt.

Run:
```bash
cd /tmp && npm create vite@latest travel-planning-scaffold -- --template react-ts
```

Then move the generated files into the repo:
```bash
cd /Users/haixinzhou/travel_planning
cp -r /tmp/travel-planning-scaffold/{src,index.html,vite.config.ts,tsconfig*.json,package.json,public} .
rm -rf /tmp/travel-planning-scaffold
```

- [ ] **Step 2: Replace boilerplate `App.tsx` and `main.tsx` with minimal placeholders**

Replace `src/App.tsx` with:
```tsx
export default function App() {
  return <div className="p-8">Travel Planner — scaffold ready</div>;
}
```

Replace `src/main.tsx` with:
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

Delete `src/App.css` if present and replace `src/index.css` with an empty file (Tailwind directives go in next task).

- [ ] **Step 3: Install dependencies and run dev server to verify**

Run:
```bash
npm install
npm run dev
```
Expected: server starts on `http://localhost:5173`, page shows "Travel Planner — scaffold ready". Stop with Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Scaffold Vite + React + TypeScript project"
```

---

## Task 2: Add Tailwind CSS

**Files:**
- Create: `tailwind.config.js`, `postcss.config.js`
- Modify: `src/index.css`, `src/App.tsx`

- [ ] **Step 1: Install Tailwind**

```bash
npm install -D tailwindcss@^3.4 postcss autoprefixer
npx tailwindcss init -p
```
Expected: creates `tailwind.config.js` and `postcss.config.js`.

- [ ] **Step 2: Configure content globs**

Replace `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1a1a1a",
        canvas: "#fcfcfc",
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 3: Add Tailwind directives**

Replace `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #root { height: 100%; }
body { background: theme('colors.canvas'); color: theme('colors.ink'); }
```

- [ ] **Step 4: Sanity check Tailwind works**

Replace `src/App.tsx`:
```tsx
export default function App() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Travel Planner</h1>
      <p className="text-sm text-gray-500">Tailwind is wired up.</p>
    </div>
  );
}
```

Run `npm run dev`, confirm the page renders with the styled heading. Stop with Ctrl+C.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Wire up Tailwind CSS"
```

---

## Task 3: Add Vitest + React Testing Library

**Files:**
- Create: `vitest.config.ts`, `tests/setup.ts`
- Modify: `package.json` (add `test` script)

- [ ] **Step 1: Install dev dependencies**

```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "tests/**/*.test.{ts,tsx}"],
  },
});
```

- [ ] **Step 3: Create `tests/setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 4: Add test script**

Edit `package.json` `scripts`:
```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 5: Verify Vitest runs (will report no tests found)**

```bash
npm test
```
Expected: exits cleanly with "No test files found" or similar. (Vitest 1.x exits 0 with no tests; if it exits non-zero set `passWithNoTests: true` in `vitest.config.ts` test config.)

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add Vitest + React Testing Library"
```

---

## Task 4: Slug generator (TDD)

**Files:**
- Create: `src/lib/slug.ts`, `src/lib/slug.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/slug.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { generateSlug } from "./slug";

describe("generateSlug", () => {
  it("returns a 16-character string", () => {
    expect(generateSlug()).toHaveLength(16);
  });

  it("uses only base62 characters (0-9, a-z, A-Z)", () => {
    for (let i = 0; i < 50; i++) {
      expect(generateSlug()).toMatch(/^[0-9a-zA-Z]{16}$/);
    }
  });

  it("returns a different value on repeated calls", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) seen.add(generateSlug());
    expect(seen.size).toBe(100);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

```bash
npm test -- src/lib/slug.test.ts
```
Expected: FAIL — `Cannot find module './slug'`.

- [ ] **Step 3: Implement**

Create `src/lib/slug.ts`:
```ts
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function generateSlug(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}
```

- [ ] **Step 4: Run to verify it passes**

```bash
npm test -- src/lib/slug.test.ts
```
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add slug generator with tests"
```

---

## Task 5: Date helpers (TDD)

**Files:**
- Create: `src/lib/dates.ts`, `src/lib/dates.test.ts`

These helpers are pure functions on ISO date strings (`"YYYY-MM-DD"`). Avoid `Date` arithmetic across DST by working in UTC.

- [ ] **Step 1: Write the failing tests**

Create `src/lib/dates.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { enumerateDays, isWithinRange, daysBetween } from "./dates";

describe("enumerateDays", () => {
  it("returns inclusive list of ISO dates from start to end", () => {
    expect(enumerateDays("2026-04-30", "2026-05-03")).toEqual([
      "2026-04-30",
      "2026-05-01",
      "2026-05-02",
      "2026-05-03",
    ]);
  });

  it("returns single-element array when start === end", () => {
    expect(enumerateDays("2026-04-30", "2026-04-30")).toEqual(["2026-04-30"]);
  });

  it("returns empty array when end < start", () => {
    expect(enumerateDays("2026-05-03", "2026-04-30")).toEqual([]);
  });
});

describe("isWithinRange", () => {
  it("is true at boundaries", () => {
    expect(isWithinRange("2026-04-30", "2026-04-30", "2026-05-03")).toBe(true);
    expect(isWithinRange("2026-05-03", "2026-04-30", "2026-05-03")).toBe(true);
  });

  it("is false outside the range", () => {
    expect(isWithinRange("2026-04-29", "2026-04-30", "2026-05-03")).toBe(false);
    expect(isWithinRange("2026-05-04", "2026-04-30", "2026-05-03")).toBe(false);
  });
});

describe("daysBetween", () => {
  it("returns inclusive day count", () => {
    expect(daysBetween("2026-04-30", "2026-05-03")).toBe(4);
    expect(daysBetween("2026-04-30", "2026-04-30")).toBe(1);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

```bash
npm test -- src/lib/dates.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

Create `src/lib/dates.ts`:
```ts
export type IsoDate = string; // "YYYY-MM-DD"

function toUtcMs(d: IsoDate): number {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
}

function fromUtcMs(ms: number): IsoDate {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function enumerateDays(start: IsoDate, end: IsoDate): IsoDate[] {
  const startMs = toUtcMs(start);
  const endMs = toUtcMs(end);
  if (endMs < startMs) return [];
  const out: IsoDate[] = [];
  for (let ms = startMs; ms <= endMs; ms += DAY_MS) out.push(fromUtcMs(ms));
  return out;
}

export function isWithinRange(date: IsoDate, start: IsoDate, end: IsoDate): boolean {
  const ms = toUtcMs(date);
  return ms >= toUtcMs(start) && ms <= toUtcMs(end);
}

export function daysBetween(start: IsoDate, end: IsoDate): number {
  const startMs = toUtcMs(start);
  const endMs = toUtcMs(end);
  if (endMs < startMs) return 0;
  return Math.round((endMs - startMs) / DAY_MS) + 1;
}
```

- [ ] **Step 4: Run to verify it passes**

```bash
npm test -- src/lib/dates.test.ts
```
Expected: PASS, 7 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add date helpers with tests"
```

---

## Task 6: Type definitions

**Files:**
- Create: `src/lib/types.ts`

Phase 1 stores `transit_mode`, `from_city_id`, `to_city_id`, `cost`, `currency`, `booked`, `booking_ref` in the schema (so we don't migrate later) but the UI only exposes activity + lodging. Types include all columns; UI restricts the discriminated union for now.

- [ ] **Step 1: Create `src/lib/types.ts`**

```ts
export type Uuid = string;
export type IsoDate = string;
export type IsoTime = string; // "HH:MM"

export interface Trip {
  id: Uuid;
  slug: string;
  name: string;
  start_date: IsoDate;
  end_date: IsoDate;
  password_hash: string | null;
  created_at: string;
  updated_at: string;
}

export interface City {
  id: Uuid;
  trip_id: Uuid;
  name: string;
  start_date: IsoDate;
  end_date: IsoDate;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type ItemType = "activity" | "lodging" | "transit";

export interface Item {
  id: Uuid;
  trip_id: Uuid;
  city_id: Uuid | null;
  type: ItemType;
  name: string;
  date: IsoDate | null;
  start_time: IsoTime | null;
  end_time: IsoTime | null;
  lat: number | null;
  lng: number | null;
  address: string | null;
  cost: number | null;
  currency: string;
  booked: boolean;
  booking_ref: string | null;
  notes: string | null;
  transit_mode: string | null;
  from_city_id: Uuid | null;
  to_city_id: Uuid | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type NewTrip = Pick<Trip, "name" | "start_date" | "end_date">;
export type NewCity = Pick<City, "trip_id" | "name" | "start_date" | "end_date">;
export type NewItem = Pick<Item, "trip_id" | "city_id" | "type" | "name"> &
  Partial<Pick<Item, "date" | "start_time" | "end_time" | "address" | "notes">>;
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add core type definitions"
```

---

## Task 7: Supabase project + Phase 1 schema migration

**Files:**
- Create: `supabase/migrations/20260429000000_phase1_schema.sql`, `.env.example`

This task includes a manual step (creating the Supabase project). The migration SQL is committed to the repo regardless.

- [ ] **Step 1: Create the Supabase project (manual)**

1. Go to <https://supabase.com>, create a free account.
2. Create a new project named `travel-planning`. Pick a region close to you.
3. After provisioning, open **Project Settings → API** and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public** API key

- [ ] **Step 2: Create `.env.example`**

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

- [ ] **Step 3: Create `.env.local` (not committed)**

Copy `.env.example` to `.env.local` and fill in real values. Confirm `.env.local` is gitignored:
```bash
git check-ignore -v .env.local
```
Expected: prints the `.gitignore` line that ignores it. (It is — `.env.local` is in our existing gitignore.)

- [ ] **Step 4: Create the migration file**

Create `supabase/migrations/20260429000000_phase1_schema.sql`:
```sql
-- Phase 1 schema: trips, cities, items.
-- RLS is permissive in Phase 1 (no auth yet). Tightened in Phase 2.

create extension if not exists "pgcrypto";

create table if not exists public.trips (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  name          text not null,
  start_date    date not null,
  end_date      date not null,
  password_hash text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.cities (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  name        text not null,
  start_date  date not null,
  end_date    date not null,
  sort_order  integer not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists cities_trip_idx on public.cities(trip_id, sort_order);

create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references public.trips(id) on delete cascade,
  city_id       uuid references public.cities(id) on delete set null,
  type          text not null check (type in ('activity','lodging','transit')),
  name          text not null,
  date          date,
  start_time    time,
  end_time      time,
  lat           double precision,
  lng           double precision,
  address       text,
  cost          numeric(10,2),
  currency      text not null default 'CNY',
  booked        boolean not null default false,
  booking_ref   text,
  notes         text,
  transit_mode  text check (transit_mode in ('train','flight','bus','car','taxi','metro','walk','other')),
  from_city_id  uuid references public.cities(id) on delete set null,
  to_city_id    uuid references public.cities(id) on delete set null,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists items_trip_date_idx on public.items(trip_id, date, start_time);
create index if not exists items_trip_city_date_idx on public.items(trip_id, city_id, date);

-- Updated_at trigger
create or replace function public.touch_updated_at() returns trigger as $$
begin new.updated_at := now(); return new; end $$ language plpgsql;

drop trigger if exists trips_touch on public.trips;
create trigger trips_touch before update on public.trips
  for each row execute function public.touch_updated_at();

drop trigger if exists cities_touch on public.cities;
create trigger cities_touch before update on public.cities
  for each row execute function public.touch_updated_at();

drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items
  for each row execute function public.touch_updated_at();

-- Phase 1 RLS: permissive. Phase 2 will replace these with token-based policies.
alter table public.trips   enable row level security;
alter table public.cities  enable row level security;
alter table public.items   enable row level security;

create policy "phase1_open_trips"  on public.trips   for all using (true) with check (true);
create policy "phase1_open_cities" on public.cities  for all using (true) with check (true);
create policy "phase1_open_items"  on public.items   for all using (true) with check (true);
```

- [ ] **Step 5: Apply the migration**

Easiest path for Phase 1 is the Supabase Dashboard SQL Editor:
1. Open your project → **SQL Editor → New query**.
2. Paste the entire migration file contents.
3. Click **Run**. Expect: `Success. No rows returned.`

(Alternative: install the Supabase CLI and run `supabase db push` — overkill for a single migration.)

- [ ] **Step 6: Verify schema landed**

In the dashboard, open **Table Editor**. You should see `trips`, `cities`, `items` with the columns above.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Add Phase 1 Supabase schema migration"
```

---

## Task 8: Supabase client + smoke test

**Files:**
- Create: `src/lib/supabase.ts`, `src/lib/supabase.test.ts`

- [ ] **Step 1: Install Supabase JS**

```bash
npm install @supabase/supabase-js
```

- [ ] **Step 2: Write the failing smoke test**

Create `src/lib/supabase.test.ts`:
```ts
import { describe, it, expect, vi } from "vitest";

vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
vi.stubEnv("VITE_SUPABASE_ANON_KEY", "anon-key");

describe("supabase client", () => {
  it("exports a client with from()", async () => {
    const { supabase } = await import("./supabase");
    expect(typeof supabase.from).toBe("function");
  });
});
```

- [ ] **Step 3: Run to verify it fails**

```bash
npm test -- src/lib/supabase.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 4: Implement**

Create `src/lib/supabase.ts`:
```ts
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill in your values."
  );
}

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: false },
});
```

- [ ] **Step 5: Run to verify it passes**

```bash
npm test -- src/lib/supabase.test.ts
```
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add Supabase client"
```

---

## Task 9: trips API

**Files:**
- Create: `src/api/trips.ts`

API modules wrap raw Supabase calls. We don't unit-test API modules in Phase 1 — the SDK calls would just be mocked back to themselves. We'll exercise these via the integration smoke at the end.

- [ ] **Step 1: Implement**

Create `src/api/trips.ts`:
```ts
import { supabase } from "../lib/supabase";
import { generateSlug } from "../lib/slug";
import type { Trip, NewTrip } from "../lib/types";

export async function createTrip(input: NewTrip): Promise<Trip> {
  const slug = generateSlug();
  const { data, error } = await supabase
    .from("trips")
    .insert({ ...input, slug })
    .select()
    .single();
  if (error) throw error;
  return data as Trip;
}

export async function getTripBySlug(slug: string): Promise<Trip | null> {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as Trip | null) ?? null;
}
```

- [ ] **Step 2: Type-check**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add trips API"
```

---

## Task 10: cities API

**Files:**
- Create: `src/api/cities.ts`

- [ ] **Step 1: Implement**

Create `src/api/cities.ts`:
```ts
import { supabase } from "../lib/supabase";
import type { City, NewCity, Uuid } from "../lib/types";

export async function listCities(tripId: Uuid): Promise<City[]> {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .eq("trip_id", tripId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as City[];
}

export async function createCity(input: NewCity): Promise<City> {
  // Place new city at end: max sort_order + 1.
  const existing = await listCities(input.trip_id);
  const sort_order = existing.length === 0 ? 0 : Math.max(...existing.map(c => c.sort_order)) + 1;
  const { data, error } = await supabase
    .from("cities")
    .insert({ ...input, sort_order })
    .select()
    .single();
  if (error) throw error;
  return data as City;
}

export async function updateCity(id: Uuid, patch: Partial<Omit<City, "id" | "trip_id" | "created_at" | "updated_at">>): Promise<City> {
  const { data, error } = await supabase
    .from("cities")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as City;
}

export async function deleteCity(id: Uuid): Promise<void> {
  const { error } = await supabase.from("cities").delete().eq("id", id);
  if (error) throw error;
}
```

- [ ] **Step 2: Type-check**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add cities API"
```

---

## Task 11: items API

**Files:**
- Create: `src/api/items.ts`

- [ ] **Step 1: Implement**

Create `src/api/items.ts`:
```ts
import { supabase } from "../lib/supabase";
import type { Item, NewItem, Uuid } from "../lib/types";

export async function listItems(tripId: Uuid): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("trip_id", tripId)
    .order("date", { ascending: true, nullsFirst: false })
    .order("start_time", { ascending: true, nullsFirst: false })
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Item[];
}

export async function createItem(input: NewItem): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Item;
}

export async function updateItem(
  id: Uuid,
  patch: Partial<Omit<Item, "id" | "trip_id" | "created_at" | "updated_at">>
): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Item;
}

export async function deleteItem(id: Uuid): Promise<void> {
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw error;
}
```

- [ ] **Step 2: Type-check**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add items API"
```

---

## Task 12: TanStack Query hooks

**Files:**
- Create: `src/hooks/useTrip.ts`, `src/hooks/useCities.ts`, `src/hooks/useItems.ts`

- [ ] **Step 1: Install TanStack Query**

```bash
npm install @tanstack/react-query
```

- [ ] **Step 2: Implement `useTrip`**

Create `src/hooks/useTrip.ts`:
```ts
import { useQuery } from "@tanstack/react-query";
import { getTripBySlug } from "../api/trips";

export function useTrip(slug: string | undefined) {
  return useQuery({
    queryKey: ["trip", slug],
    queryFn: () => getTripBySlug(slug!),
    enabled: !!slug,
  });
}
```

- [ ] **Step 3: Implement `useCities`**

Create `src/hooks/useCities.ts`:
```ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCity, deleteCity, listCities, updateCity } from "../api/cities";
import type { City, NewCity, Uuid } from "../lib/types";

export function useCities(tripId: Uuid | undefined) {
  return useQuery({
    queryKey: ["cities", tripId],
    queryFn: () => listCities(tripId!),
    enabled: !!tripId,
  });
}

export function useCreateCity(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewCity) => createCity(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cities", tripId] }),
  });
}

export function useUpdateCity(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: Uuid; patch: Partial<City> }) => updateCity(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cities", tripId] }),
  });
}

export function useDeleteCity(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: Uuid) => deleteCity(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cities", tripId] }),
  });
}
```

- [ ] **Step 4: Implement `useItems`**

Create `src/hooks/useItems.ts`:
```ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createItem, deleteItem, listItems, updateItem } from "../api/items";
import type { Item, NewItem, Uuid } from "../lib/types";

export function useItems(tripId: Uuid | undefined) {
  return useQuery({
    queryKey: ["items", tripId],
    queryFn: () => listItems(tripId!),
    enabled: !!tripId,
  });
}

export function useCreateItem(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewItem) => createItem(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items", tripId] }),
  });
}

export function useUpdateItem(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: Uuid; patch: Partial<Item> }) => updateItem(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items", tripId] }),
  });
}

export function useDeleteItem(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: Uuid) => deleteItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items", tripId] }),
  });
}
```

- [ ] **Step 5: Type-check**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add TanStack Query hooks for trip, cities, items"
```

---

## Task 13: App shell — Router + QueryClient + Home + TripPage stubs

**Files:**
- Create: `src/pages/HomePage.tsx`, `src/pages/TripPage.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

- [ ] **Step 1: Install React Router**

```bash
npm install react-router-dom
```

- [ ] **Step 2: Create page stubs**

Create `src/pages/HomePage.tsx`:
```tsx
export default function HomePage() {
  return <div className="p-8">Home (coming next task)</div>;
}
```

Create `src/pages/TripPage.tsx`:
```tsx
import { useParams } from "react-router-dom";

export default function TripPage() {
  const { slug } = useParams();
  return <div className="p-8">Trip page for slug: {slug}</div>;
}
```

- [ ] **Step 3: Wire up router**

Replace `src/App.tsx`:
```tsx
import { BrowserRouter, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import TripPage from "./pages/TripPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/t/:slug" element={<TripPage />} />
        <Route path="*" element={<div className="p-8">Not found.</div>} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 4: Wire up QueryClient**

Replace `src/main.tsx`:
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 30, refetchOnWindowFocus: true } },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
```

- [ ] **Step 5: Verify routes work**

Run `npm run dev`, open `http://localhost:5173/` (Home stub), then `http://localhost:5173/t/abc123` (Trip stub showing the slug). Ctrl+C to stop.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Wire up Router, QueryClient, and page stubs"
```

---

## Task 14: Home page — create-trip form

**Files:**
- Modify: `src/pages/HomePage.tsx`

- [ ] **Step 1: Implement**

Replace `src/pages/HomePage.tsx`:
```tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createTrip } from "../api/trips";
import type { NewTrip } from "../lib/types";

export default function HomePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: NewTrip) => createTrip(input),
    onSuccess: (trip) => navigate(`/t/${trip.slug}`),
    onError: (err: Error) => setError(err.message),
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !start || !end) {
      setError("Please fill in all fields.");
      return;
    }
    if (end < start) {
      setError("End date can't be before start date.");
      return;
    }
    mutation.mutate({ name: name.trim(), start_date: start, end_date: end });
  }

  return (
    <div className="min-h-full flex items-center justify-center p-8">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold">Start a new trip</h1>
          <p className="mt-1 text-sm text-gray-500">No accounts. You'll get a private link to share.</p>
        </div>
        <label className="block">
          <span className="text-sm font-medium">Trip name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-ink focus:outline-none"
            placeholder="China Trip 2026"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-medium">Start date</span>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">End date</span>
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
          </label>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded bg-ink py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {mutation.isPending ? "Creating…" : "Create trip"}
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Manual verification**

Run `npm run dev`, fill in the form, submit. Expected: page navigates to `/t/<random-slug>`. Verify in Supabase Dashboard → Table Editor → `trips` that the row exists. Ctrl+C to stop.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Implement create-trip form on home page"
```

---

## Task 15: Trip page shell — TopBar + Tabs + layout D skeleton

**Files:**
- Create: `src/components/TopBar.tsx`, `src/components/Tabs.tsx`
- Modify: `src/pages/TripPage.tsx`

- [ ] **Step 1: Implement `TopBar`**

Create `src/components/TopBar.tsx`:
```tsx
import { useQueryClient } from "@tanstack/react-query";
import type { Trip } from "../lib/types";

export default function TopBar({ trip }: { trip: Trip }) {
  const qc = useQueryClient();
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
      <div>
        <h1 className="text-base font-semibold">{trip.name}</h1>
        <p className="text-xs text-gray-500">
          {trip.start_date} – {trip.end_date}
        </p>
      </div>
      <button
        onClick={() => qc.invalidateQueries()}
        className="rounded border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
      >
        Refresh
      </button>
    </header>
  );
}
```

- [ ] **Step 2: Implement `Tabs`**

Create `src/components/Tabs.tsx`:
```tsx
export default function Tabs() {
  return (
    <nav className="flex gap-5 border-b border-gray-200 bg-gray-50 px-5 text-xs">
      <span className="border-b-2 border-ink py-2 font-medium">Overview</span>
      <span className="py-2 text-gray-400" title="Coming in Phase 3">Map</span>
      <span className="py-2 text-gray-400" title="Coming in Phase 3">Checklist</span>
    </nav>
  );
}
```

- [ ] **Step 3: Wire up TripPage shell**

Replace `src/pages/TripPage.tsx`:
```tsx
import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <aside className="w-44 border-r border-gray-200 bg-gray-50 p-3 text-sm text-gray-500">Sidebar (next task)</aside>
        <main className="flex-1 p-5 text-sm text-gray-500">Day list (next task)</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Manual verification**

Run `npm run dev`, navigate to a trip URL from Task 14. Expected: top bar with name + dates + refresh button, tab strip, two empty panes.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add TripPage shell with TopBar, Tabs, and layout D scaffolding"
```

---

## Task 16: Sidebar — list cities + add city form

**Files:**
- Create: `src/components/Sidebar.tsx`, `src/components/CityRow.tsx`, `src/components/AddCityForm.tsx`
- Modify: `src/pages/TripPage.tsx`

- [ ] **Step 1: Implement `CityRow`**

Create `src/components/CityRow.tsx`:
```tsx
import type { City } from "../lib/types";

interface Props {
  city: City;
  selected: boolean;
  onClick: () => void;
}

export default function CityRow({ city, selected, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded px-2 py-1.5 text-left text-sm ${
        selected ? "bg-ink text-white" : "hover:bg-white"
      }`}
    >
      <div className="font-medium">{city.name}</div>
      <div className={`text-[10px] ${selected ? "text-gray-300" : "text-gray-500"}`}>
        {city.start_date} – {city.end_date}
      </div>
    </button>
  );
}
```

- [ ] **Step 2: Implement `AddCityForm`**

Create `src/components/AddCityForm.tsx`:
```tsx
import { useState } from "react";
import { useCreateCity } from "../hooks/useCities";
import type { Trip } from "../lib/types";

export default function AddCityForm({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const [name, setName] = useState("");
  const [start, setStart] = useState(trip.start_date);
  const [end, setEnd] = useState(trip.end_date);
  const create = useCreateCity(trip.id);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !start || !end || end < start) return;
    create.mutate(
      { trip_id: trip.id, name: name.trim(), start_date: start, end_date: end },
      { onSuccess: onClose }
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded border border-gray-200 bg-white p-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Beijing"
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
      />
      <div className="grid grid-cols-2 gap-1">
        <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="rounded border border-gray-300 px-1 py-1 text-xs" />
        <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="rounded border border-gray-300 px-1 py-1 text-xs" />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={create.isPending} className="rounded bg-ink px-2 py-1 text-xs text-white disabled:opacity-50">
          {create.isPending ? "Adding…" : "Add"}
        </button>
        <button type="button" onClick={onClose} className="rounded border border-gray-300 px-2 py-1 text-xs">
          Cancel
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 3: Implement `Sidebar`**

Create `src/components/Sidebar.tsx`:
```tsx
import { useState } from "react";
import type { City, Trip, Uuid } from "../lib/types";
import { useCities } from "../hooks/useCities";
import CityRow from "./CityRow";
import AddCityForm from "./AddCityForm";

interface Props {
  trip: Trip;
  selectedCityId: Uuid | null;
  onSelect: (id: Uuid | null) => void;
}

export default function Sidebar({ trip, selectedCityId, onSelect }: Props) {
  const { data: cities = [] } = useCities(trip.id);
  const [adding, setAdding] = useState(false);

  return (
    <aside className="w-48 shrink-0 space-y-2 border-r border-gray-200 bg-gray-50 p-3">
      <div className="space-y-1">
        {cities.map((c: City) => (
          <CityRow key={c.id} city={c} selected={c.id === selectedCityId} onClick={() => onSelect(c.id)} />
        ))}
        {cities.length === 0 && !adding && (
          <p className="px-1 text-[11px] text-gray-500">No cities yet.</p>
        )}
      </div>
      {adding ? (
        <AddCityForm trip={trip} onClose={() => setAdding(false)} />
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full rounded border border-dashed border-gray-300 px-2 py-1.5 text-xs text-gray-600 hover:bg-white"
        >
          + Add city
        </button>
      )}
    </aside>
  );
}
```

- [ ] **Step 4: Wire Sidebar into TripPage**

Replace `src/pages/TripPage.tsx`:
```tsx
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import { useCities } from "../hooks/useCities";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";
import Sidebar from "../components/Sidebar";
import type { Uuid } from "../lib/types";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);
  const { data: cities = [] } = useCities(trip?.id);
  const [selectedCityId, setSelectedCityId] = useState<Uuid | null>(null);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  // Auto-select first city when cities arrive and nothing is selected.
  const effectiveCityId = selectedCityId ?? cities[0]?.id ?? null;

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <Sidebar trip={trip} selectedCityId={effectiveCityId} onSelect={setSelectedCityId} />
        <main className="flex-1 overflow-auto p-5 text-sm text-gray-500">
          {effectiveCityId ? "Day list (next task)" : "Add a city in the sidebar to get started."}
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Manual verification**

Run `npm run dev`. On a trip page, click "+ Add city", enter "Beijing" with date range, submit. Expected: row appears; clicking it selects (highlights) it.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add Sidebar with city list and add-city form"
```

---

## Task 17: Day list + Day blocks (no items yet)

**Files:**
- Create: `src/components/DayList.tsx`, `src/components/DayBlock.tsx`
- Modify: `src/pages/TripPage.tsx`

- [ ] **Step 1: Implement `DayBlock`**

Create `src/components/DayBlock.tsx`:
```tsx
import type { City, IsoDate, Item } from "../lib/types";

interface Props {
  city: City;
  date: IsoDate;
  items: Item[];
  onAddItem: (date: IsoDate) => void;
}

export default function DayBlock({ date, items, onAddItem }: Props) {
  const dayLabel = new Date(date + "T00:00:00Z").toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <section className="border-b border-dashed border-gray-200 px-1 py-3">
      <div className="mb-2 text-[10px] uppercase tracking-wide text-gray-500">{dayLabel}</div>
      <ul className="space-y-1">
        {items.length === 0 && (
          <li className="text-xs italic text-gray-400">Nothing planned yet.</li>
        )}
        {items.map((it) => (
          <li key={it.id} className="text-xs text-gray-700">
            {it.start_time ? <span className="mr-2 tabular-nums text-gray-500">{it.start_time.slice(0, 5)}</span> : null}
            {it.name}
          </li>
        ))}
      </ul>
      <button
        onClick={() => onAddItem(date)}
        className="mt-2 text-[11px] text-gray-500 hover:text-ink"
      >
        + Add item
      </button>
    </section>
  );
}
```

- [ ] **Step 2: Implement `DayList`**

Create `src/components/DayList.tsx`:
```tsx
import { useMemo } from "react";
import { enumerateDays } from "../lib/dates";
import type { City, IsoDate, Item } from "../lib/types";
import DayBlock from "./DayBlock";

interface Props {
  city: City;
  items: Item[];
  onAddItem: (date: IsoDate) => void;
}

export default function DayList({ city, items, onAddItem }: Props) {
  const days = useMemo(() => enumerateDays(city.start_date, city.end_date), [city.start_date, city.end_date]);

  // Group items by date (ignore items without a date — those are wishlist, deferred to a later phase).
  const byDate = useMemo(() => {
    const map = new Map<IsoDate, Item[]>();
    for (const it of items) {
      if (!it.date) continue;
      if (it.city_id !== city.id) continue;
      const arr = map.get(it.date) ?? [];
      arr.push(it);
      map.set(it.date, arr);
    }
    // Sort within each day: timed first (by start_time), then untimed by sort_order.
    for (const [d, arr] of map.entries()) {
      arr.sort((a, b) => {
        if (a.start_time && b.start_time) return a.start_time.localeCompare(b.start_time);
        if (a.start_time) return -1;
        if (b.start_time) return 1;
        return a.sort_order - b.sort_order;
      });
      map.set(d, arr);
    }
    return map;
  }, [items, city.id]);

  return (
    <div className="space-y-1">
      <h2 className="mb-3 text-base font-semibold">{city.name} · {days.length} days</h2>
      {days.map((d) => (
        <DayBlock key={d} city={city} date={d} items={byDate.get(d) ?? []} onAddItem={onAddItem} />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Wire `DayList` into `TripPage`**

Replace the relevant portion of `src/pages/TripPage.tsx`:
```tsx
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import { useCities } from "../hooks/useCities";
import { useItems } from "../hooks/useItems";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";
import Sidebar from "../components/Sidebar";
import DayList from "../components/DayList";
import type { IsoDate, Uuid } from "../lib/types";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);
  const { data: cities = [] } = useCities(trip?.id);
  const { data: items = [] } = useItems(trip?.id);
  const [selectedCityId, setSelectedCityId] = useState<Uuid | null>(null);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  const effectiveCityId = selectedCityId ?? cities[0]?.id ?? null;
  const selectedCity = cities.find((c) => c.id === effectiveCityId) ?? null;

  function handleAddItem(date: IsoDate) {
    // Wired up in Task 18.
    console.log("add item for", date);
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <Sidebar trip={trip} selectedCityId={effectiveCityId} onSelect={setSelectedCityId} />
        <main className="flex-1 overflow-auto p-5">
          {selectedCity ? (
            <DayList city={selectedCity} items={items} onAddItem={handleAddItem} />
          ) : (
            <p className="text-sm text-gray-500">Add a city in the sidebar to get started.</p>
          )}
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Manual verification**

Run `npm run dev`. With at least one city added: select it, expect a list of N day blocks (one per day in the city's date range), each with "Nothing planned yet." and a "+ Add item" button (which currently just logs).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Render day blocks within selected city"
```

---

## Task 18: Add-item modal (activity / lodging only)

**Files:**
- Create: `src/components/AddItemModal.tsx`
- Modify: `src/pages/TripPage.tsx`

- [ ] **Step 1: Implement `AddItemModal`**

Create `src/components/AddItemModal.tsx`:
```tsx
import { useState } from "react";
import { useCreateItem } from "../hooks/useItems";
import type { City, IsoDate, ItemType, Trip } from "../lib/types";

interface Props {
  trip: Trip;
  city: City;
  date: IsoDate;
  onClose: () => void;
}

export default function AddItemModal({ trip, city, date, onClose }: Props) {
  const [type, setType] = useState<ItemType>("activity");
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const create = useCreateItem(trip.id);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate(
      {
        trip_id: trip.id,
        city_id: city.id,
        type,
        name: name.trim(),
        date,
        start_time: time || undefined,
        notes: notes.trim() || undefined,
      },
      { onSuccess: onClose }
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-3 rounded-lg bg-white p-5 shadow-lg">
        <div>
          <h2 className="text-base font-semibold">Add to {city.name}</h2>
          <p className="text-xs text-gray-500">{date}</p>
        </div>
        <div className="flex gap-2">
          {(["activity", "lodging"] as ItemType[]).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setType(t)}
              className={`rounded border px-3 py-1 text-xs ${type === t ? "border-ink bg-ink text-white" : "border-gray-300"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={type === "lodging" ? "Hotel / lodging name" : "What are you doing?"}
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
        />
        <label className="block text-xs">
          <span className="text-gray-600">Time (optional)</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          />
        </label>
        <label className="block text-xs">
          <span className="text-gray-600">Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          />
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded border border-gray-300 px-3 py-1 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={create.isPending} className="rounded bg-ink px-3 py-1 text-sm text-white disabled:opacity-50">
            {create.isPending ? "Adding…" : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Open modal from `TripPage`**

In `src/pages/TripPage.tsx`, replace the file with:
```tsx
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import { useCities } from "../hooks/useCities";
import { useItems } from "../hooks/useItems";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";
import Sidebar from "../components/Sidebar";
import DayList from "../components/DayList";
import AddItemModal from "../components/AddItemModal";
import type { IsoDate, Uuid } from "../lib/types";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);
  const { data: cities = [] } = useCities(trip?.id);
  const { data: items = [] } = useItems(trip?.id);
  const [selectedCityId, setSelectedCityId] = useState<Uuid | null>(null);
  const [addingFor, setAddingFor] = useState<IsoDate | null>(null);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  const effectiveCityId = selectedCityId ?? cities[0]?.id ?? null;
  const selectedCity = cities.find((c) => c.id === effectiveCityId) ?? null;

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <Sidebar trip={trip} selectedCityId={effectiveCityId} onSelect={setSelectedCityId} />
        <main className="flex-1 overflow-auto p-5">
          {selectedCity ? (
            <DayList city={selectedCity} items={items} onAddItem={setAddingFor} />
          ) : (
            <p className="text-sm text-gray-500">Add a city in the sidebar to get started.</p>
          )}
        </main>
      </div>
      {addingFor && selectedCity && (
        <AddItemModal trip={trip} city={selectedCity} date={addingFor} onClose={() => setAddingFor(null)} />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Manual verification**

Run `npm run dev`. Click "+ Add item" on a day, fill in name + (optional) time, submit. Expect: modal closes, item appears in the day. Refresh — item persists.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add item creation modal for activities and lodging"
```

---

## Task 19: Edit + delete items inline

**Files:**
- Create: `src/components/ItemRow.tsx`
- Modify: `src/components/DayBlock.tsx`

- [ ] **Step 1: Implement `ItemRow`**

Create `src/components/ItemRow.tsx`:
```tsx
import { useState } from "react";
import type { Item } from "../lib/types";
import { useUpdateItem, useDeleteItem } from "../hooks/useItems";

export default function ItemRow({ item }: { item: Item }) {
  const update = useUpdateItem(item.trip_id);
  const del = useDeleteItem(item.trip_id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);

  function save() {
    const next = name.trim();
    setEditing(false);
    if (next && next !== item.name) update.mutate({ id: item.id, patch: { name: next } });
    else setName(item.name);
  }

  return (
    <li className="flex items-center gap-2 text-xs text-gray-700">
      <span className="w-3 text-gray-400">{item.type === "lodging" ? "🏨" : "📍"}</span>
      {item.start_time && <span className="tabular-nums text-gray-500">{item.start_time.slice(0, 5)}</span>}
      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
              setName(item.name);
              setEditing(false);
            }
          }}
          className="flex-1 rounded border border-gray-300 px-1 py-0.5 text-xs"
        />
      ) : (
        <button onClick={() => setEditing(true)} className="flex-1 cursor-text text-left hover:underline">
          {item.name}
        </button>
      )}
      <button
        onClick={() => {
          if (confirm("Delete this item?")) del.mutate(item.id);
        }}
        className="text-gray-400 hover:text-red-600"
        title="Delete"
      >
        ✕
      </button>
    </li>
  );
}
```

- [ ] **Step 2: Use `ItemRow` in `DayBlock`**

Replace the body of `src/components/DayBlock.tsx`:
```tsx
import type { City, IsoDate, Item } from "../lib/types";
import ItemRow from "./ItemRow";

interface Props {
  city: City;
  date: IsoDate;
  items: Item[];
  onAddItem: (date: IsoDate) => void;
}

export default function DayBlock({ date, items, onAddItem }: Props) {
  const dayLabel = new Date(date + "T00:00:00Z").toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <section className="border-b border-dashed border-gray-200 px-1 py-3">
      <div className="mb-2 text-[10px] uppercase tracking-wide text-gray-500">{dayLabel}</div>
      <ul className="space-y-1">
        {items.length === 0 && <li className="text-xs italic text-gray-400">Nothing planned yet.</li>}
        {items.map((it) => (
          <ItemRow key={it.id} item={it} />
        ))}
      </ul>
      <button onClick={() => onAddItem(date)} className="mt-2 text-[11px] text-gray-500 hover:text-ink">
        + Add item
      </button>
    </section>
  );
}
```

- [ ] **Step 3: Manual verification**

Run `npm run dev`. Click an item's name → it becomes an input. Edit and press Enter or blur — change saves. Click ✕ — confirm dialog, then item disappears.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Inline edit and delete for items"
```

---

## Task 20: Edit + delete cities

**Files:**
- Modify: `src/components/CityRow.tsx`, `src/components/Sidebar.tsx`

- [ ] **Step 1: Update `CityRow` to support an "edit/delete" affordance**

Replace `src/components/CityRow.tsx`:
```tsx
import { useState } from "react";
import type { City } from "../lib/types";
import { useUpdateCity, useDeleteCity } from "../hooks/useCities";

interface Props {
  city: City;
  selected: boolean;
  onClick: () => void;
}

export default function CityRow({ city, selected, onClick }: Props) {
  const update = useUpdateCity(city.trip_id);
  const del = useDeleteCity(city.trip_id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(city.name);
  const [start, setStart] = useState(city.start_date);
  const [end, setEnd] = useState(city.end_date);

  function save() {
    const next = name.trim();
    setEditing(false);
    if (!next || end < start) {
      setName(city.name);
      setStart(city.start_date);
      setEnd(city.end_date);
      return;
    }
    update.mutate({ id: city.id, patch: { name: next, start_date: start, end_date: end } });
  }

  if (editing) {
    return (
      <div className="space-y-1 rounded border border-gray-300 bg-white p-2">
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded border border-gray-300 px-1 py-0.5 text-xs" />
        <div className="grid grid-cols-2 gap-1">
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5 text-[10px]" />
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5 text-[10px]" />
        </div>
        <div className="flex gap-1">
          <button onClick={save} className="rounded bg-ink px-2 py-0.5 text-[10px] text-white">Save</button>
          <button onClick={() => { setEditing(false); setName(city.name); setStart(city.start_date); setEnd(city.end_date); }} className="rounded border border-gray-300 px-2 py-0.5 text-[10px]">
            Cancel
          </button>
          <button
            onClick={() => { if (confirm(`Delete ${city.name}?`)) del.mutate(city.id); }}
            className="ml-auto rounded border border-red-200 px-2 py-0.5 text-[10px] text-red-600"
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-start justify-between rounded px-2 py-1.5 ${selected ? "bg-ink text-white" : "hover:bg-white"}`}
    >
      <button onClick={onClick} className="flex-1 text-left text-sm">
        <div className="font-medium">{city.name}</div>
        <div className={`text-[10px] ${selected ? "text-gray-300" : "text-gray-500"}`}>
          {city.start_date} – {city.end_date}
        </div>
      </button>
      <button
        onClick={() => setEditing(true)}
        className={`opacity-0 group-hover:opacity-100 ml-1 text-[10px] ${selected ? "text-gray-200" : "text-gray-400 hover:text-ink"}`}
        title="Edit city"
      >
        ✎
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Manual verification**

Run `npm run dev`. Hover a city in the sidebar; the ✎ icon appears. Click it; the row turns into an editor. Save / Cancel / Delete all work.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Inline edit and delete for cities"
```

---

## Task 21: README + final smoke

**Files:**
- Create: `README.md` (replacing the existing one-line README)

- [ ] **Step 1: Replace `README.md`**

```markdown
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
```

- [ ] **Step 2: Run the full smoke from a fresh state**

This is the integration check. Open Supabase Dashboard SQL Editor and run:
```sql
truncate table public.items, public.cities, public.trips cascade;
```

Then in the app:
1. `npm test` — expect all unit tests pass.
2. `npm run dev`.
3. Go to `/`, create a trip ("Smoke trip", today, today + 5).
4. Verify it redirects to `/t/<slug>`.
5. Add a city ("Beijing", today, today + 2).
6. Add another city ("Shanghai", today + 2, today + 5).
7. Click Beijing → for Day 1, add an activity ("Forbidden City") with time 14:00.
8. Add a lodging item ("Hotel ABC") on Day 1, no time.
9. Verify ordering: Forbidden City (14:00) sorted before Hotel ABC (untimed).
10. Edit the activity name inline.
11. Delete the lodging item.
12. Reload the page — state persists.
13. Click Shanghai in the sidebar — its days appear.
14. Edit Shanghai's date range to (today + 3, today + 5) — its day count drops by one.

If any step fails, investigate before proceeding.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add README and complete Phase 1 smoke test"
```

---

## Done with Phase 1

You now have:
- A working create-trip flow on `/`.
- A trip page with desktop layout D (sidebar + main).
- City CRUD (sidebar) and item CRUD (day blocks), activity + lodging only.
- All data persisted in Supabase.

Phase 2 (password gate + realtime + responsive + transit/booked/cost) is the next planning round. We'll write that plan once you've kicked the tires on Phase 1.
