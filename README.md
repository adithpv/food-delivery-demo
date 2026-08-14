# Good Plate Order Management

A focused, production-oriented food delivery order flow: browse a seeded menu, manage a cart, validate delivery details, place an order, and follow its status in real time. The project is intentionally a small two-service system that is easy to test, deploy, and explain.

## Features

- Responsive, accessible menu with loading, error, empty, availability, and cart states
- Client-side cart with add, remove, increase, decrease, subtotal, and total
- React Hook Form + Zod checkout validation and clear API failure handling
- REST order CRUD with centralized errors and appropriate HTTP status codes
- PostgreSQL persistence through Prisma and deterministic menu seed data
- Transactional order creation with server-authoritative prices
- Enforced `RECEIVED → PREPARING → OUT_FOR_DELIVERY → DELIVERED` transitions
- Simulated status progression and Socket.IO updates, with API polling fallback
- Backend, component, and deterministic Playwright end-to-end tests

## Stack

| Area       | Technology                                             |
| ---------- | ------------------------------------------------------ |
| Web        | React 19, Vite, TypeScript, Tailwind CSS, React Router |
| Data/forms | TanStack Query, React Hook Form, Zod                   |
| API        | Node.js, Express, TypeScript, Socket.IO                |
| Data       | PostgreSQL, Prisma                                     |
| Tests      | Vitest, Supertest, React Testing Library, Playwright   |
| Tooling    | pnpm workspaces, ESLint, Prettier, Docker Compose      |

## Architecture

```text
Browser / React on Vercel
       │ REST + Socket.IO
       ▼
Express API on Render
       │ controller → service → repository
       ▼
Prisma → Neon PostgreSQL
```

The API/database is authoritative. The cart is local UI state, while menu and order data use TanStack Query. See [Architecture](docs/ARCHITECTURE.md), [API](docs/API.md), and [Decisions](docs/DECISIONS.md).

## Database

- `MenuItem` stores current food details, price, image, and availability.
- `Order` stores customer delivery data, status, and server-calculated total.
- `OrderItem` joins an order to a menu item and snapshots `unitPrice` and `subtotal`.

Snapshotting protects historical orders when menu prices change. Order creation fetches current prices and availability, calculates money on the server, and creates the order and lines in one PostgreSQL transaction.

## Local setup

Prerequisites: Node.js 22+, pnpm 10+, Docker, and Docker Compose.

```bash
pnpm install
cp .env.example .env
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

On Windows PowerShell, replace the copy command with:

```powershell
Copy-Item .env.example .env
```

The web app runs at `http://localhost:5173` and the API at `http://localhost:4000`. Stop local PostgreSQL with `pnpm db:down`.

## Environment variables

| Variable          | Used by    | Purpose                                             |
| ----------------- | ---------- | --------------------------------------------------- |
| `DATABASE_URL`    | API/Prisma | PostgreSQL connection string                        |
| `PORT`            | API        | HTTP/Socket.IO listening port; Render supplies this |
| `CLIENT_URL`      | API        | Allowed web origin for Express and Socket.IO CORS   |
| `NODE_ENV`        | API        | `development`, `test`, or `production`              |
| `VITE_API_URL`    | Web        | Public backend base URL                             |
| `VITE_SOCKET_URL` | Web        | Public Socket.IO backend URL                        |

Never commit `.env` or production credentials.

## Commands

```bash
pnpm dev          # run API and web in watch mode
pnpm build        # production builds for all workspaces
pnpm test         # unit and component/API tests
pnpm test:e2e     # deterministic Playwright flow
pnpm lint         # ESLint
pnpm typecheck    # strict TypeScript checks
pnpm format:check # Prettier verification
```

The Playwright scenario mocks API responses so the browser journey is deterministic. Backend service/API tests cover validation, authoritative totals, unavailable items, not-found behavior, and valid/invalid status changes.

## Deployment

### Neon PostgreSQL

1. Create a Neon project and copy its pooled PostgreSQL connection string.
2. Set Render's `DATABASE_URL` to that value.
3. Run the Prisma migration against the production URL, then run `pnpm db:seed` once.

Business code is database-provider agnostic beyond standard PostgreSQL and reads only `DATABASE_URL`.

### Render API

- Service root: repository root
- Build command: `pnpm install --frozen-lockfile && pnpm --filter @food-delivery/api prisma:generate && pnpm --filter @food-delivery/api build`
- Start command: `pnpm --filter @food-delivery/api start`
- Environment: `DATABASE_URL`, `CLIENT_URL`, `NODE_ENV=production`; Render supplies `PORT`
- Health check: `/health`

Use a normal Render web service, not a serverless function, because Socket.IO needs a long-running process.

### Vercel web

- Root directory: `apps/web`
- Build command: `pnpm build`
- Output directory: `dist`
- Environment: `VITE_API_URL` and `VITE_SOCKET_URL`, both pointing to the HTTPS Render service

`apps/web/vercel.json` sends client-side routes to `index.html`. After deployment, set API `CLIENT_URL` to the exact Vercel origin.

## Scope and trade-offs

Authentication and payments are intentionally excluded because the assessment is about order management. The status scheduler is in-process and appropriate for a demonstration; a production system needing durable jobs or horizontal scaling would move scheduling and Socket.IO fan-out to durable infrastructure. Cart contents are intentionally device-local. See [Decisions](docs/DECISIONS.md).

## AI usage

Codex (the “Matt” collaborator) assisted with requirement analysis, architecture, implementation scaffolding, tests, debugging, and documentation. The work and review boundaries are recorded honestly in [AI Usage](docs/AI_USAGE.md).
