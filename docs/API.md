# REST API

Base URL: `/`. Successful application responses use `{ "success": true, "data": ... }`. Errors use:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": {}
  }
}
```

Production responses never expose stack traces or database details.

## Health

### `GET /health`

Returns `200`:

```json
{ "status": "ok" }
```

## Menu

### `GET /api/menu`

Returns `200` with all menu items sorted by name. An empty menu is a successful empty array.

### `GET /api/menu/:id`

Returns `200` with one item. Errors: `400 INVALID_ID`, `404 NOT_FOUND`.

## Orders

### `POST /api/orders`

```json
{
  "items": [
    { "menuItemId": "11111111-1111-4111-8111-111111111111", "quantity": 2 }
  ],
  "customer": {
    "name": "John Doe",
    "address": "123 Main Street",
    "phone": "+919876543210"
  }
}
```

Returns `201` with the persisted order. The API ignores client pricing, consolidates duplicate item IDs, rejects an aggregate quantity above 20, fetches current prices and availability, and writes order/lines transactionally.

Errors include `422 VALIDATION_ERROR`, `422 INVALID_MENU_ITEM`, `422 QUANTITY_LIMIT_EXCEEDED`, `409 MENU_ITEM_UNAVAILABLE`, and `500 INTERNAL_ERROR`.

### `GET /api/orders`

Returns `200` with orders newest first, including their items.

### `GET /api/orders/:id`

Returns `200` with a complete order. Errors: `400 INVALID_ID`, `404 NOT_FOUND`.

### `PATCH /api/orders/:id`

```json
{ "status": "PREPARING" }
```

Supported statuses are `RECEIVED`, `PREPARING`, `OUT_FOR_DELIVERY`, and `DELIVERED`. Only the immediate next state is legal. Returns `200` and emits a Socket.IO update after persistence. Errors: `400 INVALID_ID`, `404 NOT_FOUND`, `422 VALIDATION_ERROR`, `409 INVALID_STATUS_TRANSITION`.

### `DELETE /api/orders/:id`

Returns `204` and removes the order plus its order items. This endpoint exists for the assessment's CRUD coverage; a customer-facing production system would normally restrict or replace deletion with cancellation/retention rules. Errors: `400 INVALID_ID`, `404 NOT_FOUND`.

## Socket.IO

Event: `order.status.updated`

```json
{
  "orderId": "22222222-2222-4222-8222-222222222222",
  "status": "PREPARING"
}
```

Clients must filter by `orderId` and refetch/poll the REST endpoint when disconnected.

## Status codes

- `200` successful read/update
- `201` created
- `204` deleted
- `400` malformed identifier/request shape outside body validation
- `404` resource or route not found
- `409` availability or state conflict
- `422` semantically invalid body or order
- `500` unexpected server failure
