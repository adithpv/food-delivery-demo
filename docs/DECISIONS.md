# Architectural Decisions

## PostgreSQL

Orders and order lines are relational and order creation needs atomic writes. PostgreSQL provides foreign keys, decimals, transactions, constraints, and useful indexing without extra infrastructure.

## Prisma

Prisma supplies type-safe queries, schema-driven migrations, decimal handling, and concise transactional data access. Repositories keep it out of controllers and make the service testable.

## REST

The assessment explicitly requests REST. The resource-oriented menu/order endpoints are sufficient; GraphQL would add complexity without a product need.

## Historical prices and server authority

`OrderItem.unitPrice` records the database price at checkout. The service fetches items again, verifies availability, and calculates totals. This handles stale clients and prevents price manipulation. Integer minor-unit calculation avoids floating-point arithmetic in business logic; Prisma/PostgreSQL decimals preserve stored precision.

## Transactional creation

The order and all order items are created in one Prisma transaction. A failure leaves neither a partial order nor orphaned lines.

## State machine

The service owns one-way status progression rather than accepting arbitrary UI values. This prevents regressions such as `DELIVERED → PREPARING` and keeps manual API calls and simulation consistent.

## Socket.IO and deployment split

Socket.IO provides simple reconnection and a small event contract. Vercel fits the static Vite frontend; Render fits the long-running Express/Socket.IO process; Neon supplies managed PostgreSQL. The API remains the source of truth and the web app polls when live transport is unavailable.

## No microservices, Redis, or queue

One API service matches the assessment's size. The simulator uses nonblocking in-process timers. This is intentionally not durable across restarts and not coordinated across instances. At production scale, a durable job queue and shared Socket.IO adapter would be considered, but adding them here would obscure the domain logic.

## No authentication

Authentication was intentionally excluded because it is outside the assessment scope. The API still uses Helmet, origin-controlled CORS, request/body limits, validation, safe error responses, and environment-based secrets. A real public order list/update/delete API would require authorization before production customer use.

## Cart and deletion trade-offs

Cart state is local and is lost on refresh; cart persistence is not required. Hard deletion supports explicit CRUD assessment coverage and cascades order items. A regulated or operational production product would normally retain orders and expose cancellation or soft deletion instead.

## Images

The seed contains stable local-style paths while the UI maps known seed dishes to public Unsplash transforms. Production teams should download and optimize owned/licensed assets to remove the external image dependency.
