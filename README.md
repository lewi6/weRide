# YouRide (`weRide`)

YouRide is a Rwanda intercity carpooling and parcel-delivery web application connecting drivers with passengers and parcel senders across corridors like Kigali ↔ Musanze, Huye, Rubavu, and Rwamagana.

## Tech Stack

- **Frontend:** React 19, Vite 8, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons
- **Backend:** Node.js 22, Express, TypeScript, Mongoose (MongoDB), Zod validation
- **Database:** MongoDB 7 (local via Docker Compose or MongoDB Atlas via `MONGODB_URI`)
- **Testing:** Vitest, Supertest, `mongodb-memory-server`
- **Dev & Deploy:** DevContainer (`.devcontainer/`), Docker (`Dockerfile`, `docker-compose.yml`)

## Folder Structure

```text
.
├── .devcontainer/          # VS Code / DevContainer configuration
├── docs/                   # API and architecture documentation
├── public/                 # Static public assets
├── server/                 # Express + TypeScript REST API & MongoDB layer
│   ├── db/                 # MongoDB connection helper and idempotent seeder
│   ├── models/             # Mongoose schemas (Driver, Trip, Booking)
│   ├── routes/             # REST endpoints (/api/health, /trips, /drivers, /bookings)
│   ├── app.ts              # Express app factory (used by server and tests)
│   └── index.ts            # HTTP server bootstrap
├── src/                    # React + Vite frontend
│   ├── components/ui/      # shadcn/ui primitives
│   ├── components/you-ride/# YouRide domain components
│   ├── data/               # Shared Rwanda corridor data & helpers
│   └── lib/                # Utilities and typed API client
├── tests/                  # Vitest + Supertest integration & unit tests
├── AGENTS.md               # Working rules and workflow for AI agents
├── Dockerfile              # Multi-stage production container build
├── docker-compose.yml      # Local full-stack + MongoDB 7 orchestration
└── .env.example            # Versioned environment variable template
```

## Quick Start (Local Development)

### 1. Environment Variables
Copy the template and adjust if using MongoDB Atlas:

```bash
cp .env.example .env
```

Never commit `.env` (it is ignored in `.gitignore`).

### 2. Start MongoDB (Docker)
```bash
docker compose up -d mongo
```

### 3. Install & Run Frontend + API
Use Node `22.18.0` (`.nvmrc` is included):

```bash
nvm use
npm install
npm run dev:all
```

- Frontend (Vite): `http://localhost:5173` (proxies `/api/*` to the backend)
- Backend API (Express): `http://localhost:4000/api/health`

### 4. Run Full Stack with Docker Compose
```bash
docker compose up --build
```

## Running Tests & Builds

```bash
# Run the full Vitest + Supertest test suite (uses in-memory MongoDB)
npm test

# Type-check and build frontend + backend
npm run build
```

## API Reference

See [docs/api.md](docs/api.md) for endpoint contracts, query filters, and response payloads.
