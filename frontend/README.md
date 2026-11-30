# Kula Restaurant POS

Local-first POS. React 19 + Vite + Tailwind v4 + lucide-react, npm workspaces.

```
apps/pos          tablet UI
packages/sync     Dexie/IndexedDB, menu sync, idempotent outbox, API contracts, React hooks
```

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
```
`apps/pos/.env`:
```
VITE_API_URL=http://localhost:8000     # unset = built-in mock server
VITE_API_TOKEN=                        # optional bearer token
```

## Screens
Clock-in (PIN) opens a shift, then the sidebar: Dashboard, Orders (Take order / Menu / History),
Inventory, Payments, Shifts, Reports, Settings, with the Active Shift timer at the bottom.

## API hookup (packages/sync/src/contracts.ts, apps/pos/src/api/client.ts)
| Call | Endpoint |
|---|---|
| Create order | `POST /api/pos/orders/` |
| Cash / manual M-PESA payment | `POST /api/pos/payments/` |
| Menu (assumed) | `GET /api/pos/menu/` with `If-None-Match: <version>` |

### Idempotency
- Order key: a UUID v4 created with the first item on a ticket (`store/ticket.ts`), kept until the order is saved.
- Payment key: a UUID v4 created when the payment dialog opens (`PaymentDialog.tsx`).
- Local rows and outbox rows use the key as their primary key, so a double-click on Confirm or a re-submit
  writes nothing new, and every retry to the server sends the identical key.
- `flushOutbox` runs on new items, on reconnect, and every 20 s while anything waits. Network errors, 408, 429
  and 5xx are retried with the same key; other 4xx go to "Needs attention" in Settings.
- A payment is only sent after its order has a server id, so offline order + payment sync in the right order.
- `pending_verification` (manual M-PESA): the UI never waits. The ticket clears the moment the payment is saved locally.

## Offline test
Sign in online, then DevTools > Network > Offline (or `?offline`). Take orders and payments; they queue
("N waiting to sync"). Go online: they send, and the mock server returns the same answer for repeated keys.

## Still open
- Shift endpoint: not in the contract, so shifts are local and `shift_id` is the local UUID. Confirm with backend.
- Menu items and stock added on the tablet stay local. Orders containing a local-only item will be rejected by
  the backend until a menu-item endpoint exists.
- Dish photos: add files to `apps/pos/public/food/` (see README.txt there). A service worker is needed for the
  app shell and remote images to load offline.
