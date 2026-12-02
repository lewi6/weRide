# AGENTS.md — YouRide (`weRide`)

## Project Overview
YouRide is a Rwanda intercity carpooling and parcel-delivery web application. Drivers register verified profiles and publish intercity trips with passenger seat fares (RWF / seat) and parcel trunk capacity (RWF / kg); riders and parcel senders search corridors, filter trips, and submit seat or parcel requests persisted in MongoDB.

## Stack
- **Runtime:** Node.js 22 (`22.18.0` in `.nvmrc`)
- **Frontend:** React 19, Vite 8, TypeScript, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons
- **Backend:** Express, TypeScript, Mongoose (MongoDB 7), Zod
- **Testing:** Vitest, Supertest, `mongodb-memory-server`
- **Environment:** DevContainer (`.devcontainer/devcontainer.json`) and Docker (`Dockerfile`, `docker-compose.yml`)

## Working Rules
1. **Git Workflow:**
   - `main` is the production branch. Never commit features directly to `main`.
   - `develop` is the integration branch.
   - Every feature or fix goes in a `feature/<name>` (or `fix/<name>`) branch created from `develop`.
   - Before writing code for a new feature, explain the plan and list files to touch, then wait for human approval.
   - Show git commands before pushing/merging into `develop` and report any conflicts.
2. **Conventional Commits:**
   - Every commit message must use Conventional Commits format: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` (optionally scoped, e.g. `feat(api): add bookings endpoint`).
3. **Environment & Secrets Hygiene:**
   - Never hardcode secrets, credentials, or connection strings with passwords in source code.
   - Read all configuration from environment variables (`process.env.*`).
   - Keep `.env` in `.gitignore` and maintain `.env.example` with safe placeholder values.
4. **Testing Discipline:**
   - Every feature includes automated tests covering normal cases, edge cases, and expected error states (`400`, `404`, `409`).
   - Always run the **entire** test suite (`npm test`) — not just newly added tests — to catch regressions.
   - If a test fails, diagnose and explain the root cause before fixing; never weaken a test just to make it pass.
5. **Containerization:**
   - The development environment is defined in `.devcontainer/devcontainer.json`.
   - The application is packaged and deployed with `Dockerfile` and `docker-compose.yml`.

## Conventions
- **TypeScript:** Strict typing across `src/` and `server/`; no `any` casts in route handlers or API clients.
- **Validation:** Validate all incoming API request bodies and query parameters with Zod schemas before touching MongoDB.
- **API Shape:** JSON responses return consistent payloads; errors return `{ error: string, details?: unknown }` with appropriate HTTP status codes.
- **Frontend Styling:** Use semantic YouRide theme tokens in `src/index.css` (Emerald `#047857` for seats, Amber `#b45309` for parcels, `#f6f7f8` canvas) and shadcn/ui components from `src/components/ui/`.
