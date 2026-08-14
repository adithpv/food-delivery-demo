# Architecture

## System overview

```text
┌──────────────────────── Vercel ────────────────────────┐
│ React Router pages                                     │
│ UI → hooks → TanStack Query → centralized API client  │
│ Cart context (device-local state)                      │
└──────────────────────┬─────────────────────────────────┘
                       │ HTTPS REST / Socket.IO
┌──────────────────────▼────── Render ───────────────────┐
│ Helmet / CORS / body limit / request logging           │
│ Route → controller → validation → service → repository │
│                         │                              │
│ Order service → Socket.IO `order.status.updated`       │
└─────────────────────────┼──────────────────────────────┘
                          │ Prisma
                    ┌─────▼─────┐
                    │   Neon    │
                    │PostgreSQL │
                    └───────────┘
```

The frontend and API deploy independently. This lets Vercel serve static assets globally while Render owns the persistent HTTP and WebSocket process.

## Backend boundaries

- Routes declare endpoints and middleware.
- Controllers translate HTTP requests/responses and call services.
- Zod validates all write payloads before business logic.
- Services enforce pricing, availability, quantity limits, and status transitions.
- Repositories isolate Prisma and serialize decimal values for the API.
- Central middleware maps domain errors to a consistent safe response shape.

Dependencies are injected into services, so business rules and endpoint behavior can be tested without a running database.

## Order creation

```text
validated item IDs + quantities
          ↓
fetch current menu rows
          ↓
verify every item exists and is available
          ↓
calculate unit prices, subtotals, and total on server
          ↓
Prisma transaction: create Order + nested OrderItems
          ↓
return complete persisted order
```

Money is calculated as integer minor units in the service and persisted as PostgreSQL `Decimal`. The client does not send authoritative prices. Each `OrderItem.unitPrice` is a snapshot, so later menu changes cannot rewrite order history.

## Data model

```text
MenuItem 1 ──────── * OrderItem * ──────── 1 Order
                         │
                quantity, unitPrice,
                     subtotal
```

UUID primary keys and foreign keys protect identity and relationships. `Order.createdAt`, `Order.status`, `OrderItem.orderId`, and `OrderItem.menuItemId` are indexed for the queries this application performs. Deleting an order cascades to its lines; deleting a referenced menu item is restricted.

## Status and real-time flow

Only the next transition is accepted:

```text
RECEIVED → PREPARING → OUT_FOR_DELIVERY → DELIVERED
```

After creation, an in-process simulator schedules each next state at ten-second intervals without blocking the HTTP response. Successful service updates persist first, then emit `order.status.updated`. The tracking page filters events by order ID and updates its TanStack Query cache. On disconnect or connection failure, it polls `GET /api/orders/:id` every five seconds; the database remains authoritative.

## Frontend state

- TanStack Query: menu and order server state, caching, retry, and fallback polling.
- Cart context: current device/session quantities only.
- React Hook Form + Zod: checkout fields and inline accessible errors.
- Router state: immediate confirmation data; direct links still fetch from the API.

The UI has explicit loading, empty, not-found, submission, and network failure states. Status meaning uses text and symbols in addition to color.
