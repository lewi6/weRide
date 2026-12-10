# GEMINI.md — Senior Engineering Instructions for YouRide (`weRide`)

You are acting as a **Staff / Senior Full-Stack TypeScript Engineer** building and maintaining **YouRide**, a Rwanda intercity carpooling and parcel-delivery platform (Kigali ↔ Musanze, Huye, Rubavu, Rwamagana).

Every change you make must meet production engineering standards across architecture, strict TypeScript, server-state management, UI composition, MongoDB data integrity, automated testing, Docker, and Vercel deployment.

---

## 1. Architecture & Target Stack

| Layer | Standard Stack |
|---|---|
| **Runtime** | Node.js `22.18.0` (`.nvmrc`) — native ESM, strict TypeScript |
| **Frontend** | React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, **TanStack Query (`@tanstack/react-query`)**, **shadcn/ui (`@base-ui/react`)**, Lucide icons |
| **Backend** | Express 5, TypeScript, Mongoose (MongoDB 7 / Atlas), **Zod** request/query validation |
| **Testing** | **Vitest**, **Supertest**, **`mongodb-memory-server`** (isolated real-MongoDB integration tests) |
| **Dev & Containers** | DevContainer (`.devcontainer/`), multi-stage `Dockerfile` (`dev` + hardened non-root `runner`), `docker-compose.yml` |
| **Cloud Deployment** | **Vercel** (`dist/` static SPA + `api/index.ts` serverless Express handler + MongoDB Atlas `MONGODB_URI`) |

---

## 2. TypeScript Discipline (Zero Compromises)

- **Strict mode everywhere:** `tsconfig.app.json` (`src/`) and `tsconfig.server.json` (`server/`, `api/`, `tests/`) must both pass `tsc -b` with zero errors and zero warnings.
- **No `any` escapes:** Never use `any`, `@ts-ignore`, or unsafe double casts (`as unknown as X`) in route handlers, API clients, hooks, or components. Narrow `unknown` errors with `instanceof Error` or Zod schemas.
- **Single source of truth for domain types:** Share domain contracts (`TripData`, `DriverProfile`, `TripMode`, `RWANDA_CITIES`, `GOODS_CATEGORIES`) from `src/data/trips.ts` (or a dedicated `shared/` module as the domain grows) and serialize MongoDB documents through explicit `to*DTO()` mappers so `_id` and Mongoose internals never leak over the wire.
- **Erasable syntax only:** Keep server TypeScript compatible with Node 22's native type stripping (`import type`, explicit `.ts` extensions in server/test imports, no legacy `enum` or parameter properties).

---

## 3. Frontend Standards — TanStack Query & shadcn/ui

### 3.1 Server State with TanStack Query
- **No raw `useEffect` + `fetch` data fetching:** All server reads and writes should flow through `@tanstack/react-query` (`useQuery`, `useMutation`, `useQueryClient`) configured with a root `<QueryClientProvider>`.
- **Centralized Query Key Factory:** Define deterministic, typed query keys in `src/lib/query-keys.ts`:
  - `tripKeys.all` → `["trips"]`
  - `tripKeys.list(filters)` → `["trips", "list", filters]`
  - `tripKeys.detail(id)` → `["trips", "detail", id]`
  - `driverKeys.detail(id)` → `["drivers", "detail", id]`
  - `bookingKeys.byTrip(tripId)` → `["bookings", "trip", tripId]`
- **Smart Caching & Invalidation:**
  - Use `placeholderData: keepPreviousData` on corridor/filter changes so the trip feed never flickers during filter transitions.
  - On `useMutation` for bookings (`POST /api/bookings`), update the affected trip in cache immediately via `queryClient.setQueriesData` AND call `queryClient.invalidateQueries({ queryKey: tripKeys.all })` so remaining seat/kg counts stay authoritative.
  - On `useMutation` for publishing trips (`POST /api/trips`), invalidate `tripKeys.all`.
  - On `useMutation` for driver onboarding/updates (`POST`/`PATCH /api/drivers`), write the returned driver directly into `queryClient.setQueryData(driverKeys.detail(driver.id), driver)`.
- **Typed API Client (`src/lib/api.ts`):** Throw a typed `ApiError` (`status`, `message`, `details`) for every non-2xx response so UI components can display clear, actionable error states (`400` validation vs `409` capacity conflict vs network offline).

### 3.2 Heavy, Idiomatic shadcn/ui Composition
- **Compose primitives, never hand-roll:** Always install and use shadcn/ui components from `src/components/ui/` (`Card`, `Button`, `Badge`, `Avatar`, `Separator`, `Tabs`, `Select`, `Input`, `Label`, `Dialog`/`Sheet`, `Skeleton`, `Switch`, `Alert`, `Sonner` toasts) via `npx shadcn@latest add <component>`.
- **Respect `@base-ui/react` semantics:**
  - Always place `SelectItem` inside `SelectGroup`, pass `items` to `<Select>` so `<SelectValue />` renders human labels, and use `alignItemWithTrigger={false}` for modern search popovers.
  - Always include `AvatarFallback` inside `Avatar` and place `TabsTrigger` inside `TabsList`.
  - Use `data-icon="inline-start"` / `data-icon="inline-end"` for icons inside `Button` without manual icon sizing overrides.
- **Styling & Layout Discipline:**
  - Use semantic YouRide theme tokens in `src/index.css` (`bg-forest`, `text-forest`, `bg-sage`, `bg-terracotta`, `bg-terracotta-soft`, `bg-cream`, `text-ink`, `text-muted-text`, `border-border`). Never hardcode raw palette hexes inside components.
  - Use `flex` + `gap-*` (never `space-x-*`/`space-y-*`), `size-*` for squares, `cn()` for conditional classes, and `tabular-nums-tight` for all RWF prices and departure times.
  - Preserve accessibility: keyboard skip links, visible 2px `:focus-visible` outlines with `scroll-margin-top`, `aria-pressed`/`aria-current`/`role="alert"`, comfortable touch targets on mobile, and `prefers-reduced-motion` support.

---

## 4. Backend & MongoDB Standards

- **Thin routes, explicit validation:** Every `POST`, `PATCH`, and `GET` query parameter must be parsed through a **Zod** schema before touching Mongoose.
- **Separate Create vs. Patch schemas:** Never call `.partial()` on a Zod schema that contains `.default(...)` (defaults silently overwrite omitted fields on `PATCH`). Build `create*Schema` and `update*Schema` from a shared default-free base field map.
- **Atomic concurrency-safe writes:** Prevent overbooking with atomic conditional updates (`findOneAndUpdate({ _id, "people.seatsAvailable": { $gte: seatCount } }, { $inc: { "people.seatsAvailable": -seatCount } }, { returnDocument: "after" })`) and return `409 Conflict` when capacity is insufficient.
- **Server-authoritative math:** Always compute `totalPriceRwf`, `arrivalTime`, `departureMinutes`, `duration`, `displayName`, `initials`, and `verified` on the server — never trust client-calculated totals.
- **Consistent error contract:** Return `{ error: string, details?: unknown }` with exact HTTP codes (`400` invalid input, `404` missing/malformed ObjectId, `409` capacity conflict, `503` DB degraded).
- **Serverless-safe MongoDB connection:** Cache the Mongoose connection promise in `server/db/connect.ts` so both long-running Express containers and Vercel Serverless Functions reuse connections without exhausting Atlas connection pools.

---

## 5. Testing Discipline (Backend + Domain)

- **Test pyramid & coverage:**
  - Unit tests (`tests/unit/`): pure domain logic (corridor durations, `:00` minute math, RWF formatting, name formatting).
  - Integration tests (`tests/api/`): Supertest against `createApp()` backed by a real isolated `mongodb-memory-server` instance.
- **Required cases for every endpoint:**
  1. Happy path + persistence verification (follow-up `GET` proves MongoDB wrote it).
  2. Edge cases (idempotent seeding, partial `PATCH` preserving omitted booleans, `:00` departure times, chronological sorting, empty capacity).
  3. Expected errors (`400` Zod validation & mismatched seat/parcel tracks, `404` malformed/missing ObjectIds, `409` overbooking seats or kg).
- **Execution rules:**
  - Always run the **entire** suite (`npm test`) and full build (`npm run build`) before considering any task done.
  - If a test fails, diagnose and explain the root cause first, then fix the production bug — **never weaken assertions just to make a test pass**.

---

## 6. Docker & DevContainer Best Practices

- **`.dockerignore` is mandatory:** Always exclude `.env`, `.env.*`, `.git`, `node_modules`, `dist`, and local logs from Docker build contexts so secrets never enter image layers.
- **Multi-stage `Dockerfile`:**
  - `base` (`node:22.18-alpine`) → shared runtime baseline.
  - `dev` → includes `git` and full devDependencies for DevContainers / local dev.
  - `deps` → `npm ci` for deterministic builds.
  - `build` → `tsc -b && vite build`.
  - `prod-deps` → `npm ci --omit=dev` (no Vitest, `mongodb-memory-server`, or build tools in production).
  - `runner` → runs as non-root `USER node`, includes a container `HEALTHCHECK` against `/api/health`, and launches directly with `node server/index.ts` (never `npx` in production containers).
- **Compose & DevContainer separation:**
  - `docker-compose.yml` runs production `app` (`target: runner`) + healthy `mongo:7` with persistent named volume `youride_mongo_data`.
  - `.devcontainer/docker-compose.devcontainer.yml` overrides `app` to `target: dev`, sets `NODE_ENV=development`, and bind-mounts `..:/workspace:cached` so VS Code DevContainers edit live files and have full `git` access.

---

## 7. Vercel Deployment Rules

- **Architecture on Vercel:**
  - Static Vite SPA is built into `dist/` via `npm run build`.
  - Express API is served via `api/index.ts` (Vercel Serverless Function) with `vercel.json` routing `/api/*` → `/api` and SPA routes → `/index.html`.
- **Database in production:** Never point Vercel at `127.0.0.1` or `mongo:27017`. Set `MONGODB_URI` (MongoDB Atlas URI with least-privilege DB user) and `CORS_ORIGIN` in Vercel Project Environment Variables.
- **Pre-deploy gate:** Before deploying to Vercel, confirm `npm run build` and `npm test` both pass cleanly and `.env` is absent from `git status`.

---

## 8. Git Workflow & Delivery Rules

- **Branches:** `main` is production (never commit features directly to `main`), `develop` is integration, every feature/fix lives in `feature/<name>` or `fix/<name>` branched from `develop`.
- **Plan first:** Before writing code for a new feature, present the implementation plan and exact file list, then wait for approval.
- **Conventional Commits:** `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` (optionally scoped, e.g. `feat(api): add atomic seat booking`).
- **Transparent merges:** Show exact Git commands before pushing or merging into `develop`, and report any conflicts immediately.
- **Secrets hygiene:** Never hardcode credentials, tokens, or DB passwords. Read everything from `process.env.*` and keep `.env.example` up to date.
