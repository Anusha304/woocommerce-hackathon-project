# SmartCRM

SmartCRM is a local WooCommerce customer workspace with a React/Vite/Tailwind frontend, an Express API, and SQLite persistence.

The current application includes customer management, WooCommerce order tracking, and internal communication/follow-up records. Communication records are notes only: SmartCRM does not send email, phone, or WhatsApp messages. AI, authentication, and webhooks are not included.

## Requirements

- Node.js 22.13 or newer (for built-in `node:sqlite`)
- npm

## Setup

From the `smartcrm` directory:

```powershell
npm run install:all
Copy-Item backend/.env.example backend/.env
npm run dev
```

Keep the WooCommerce variables blank to use clearly labelled demo orders, or configure them in `backend/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | Backend port; defaults to `4000` |
| `CLIENT_ORIGIN` | Frontend origin allowed by CORS |
| `SQLITE_PATH` | SQLite file path relative to `backend/` |
| `WC_STORE_URL` | WooCommerce store URL |
| `WC_CONSUMER_KEY` | WooCommerce REST API consumer key |
| `WC_CONSUMER_SECRET` | WooCommerce REST API consumer secret |

WooCommerce credentials are read only by the backend. For LocalWP `.local` HTTPS hosts, certificate handling is scoped to the WooCommerce request; TLS verification remains enabled for other hosts.

The frontend is at http://localhost:5173. The backend health endpoint is http://localhost:4000/api/health.

## Features

- Customers: searchable SQLite-backed create, read, update, and delete.
- Orders: WooCommerce REST API v3 list and detail, with labelled demo fallback if the store is unavailable or unconfigured.
- Communications: customer-linked notes with Email, Phone, or WhatsApp type, optional follow-up date, and Pending/Completed status. These records do not trigger outbound messages.
- Dashboard: SQLite customer and communication counts, recent stored communication activity, and live WooCommerce order summary.

SQLite initializes `customers` and `communications` tables automatically on backend startup. Existing communication tables receive the follow-up date column through a safe startup migration.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Backend, database, and WooCommerce configuration status |
| GET/POST | `/api/customers` | List/search and create customers |
| GET/PUT/DELETE | `/api/customers/:id` | Read, update, and delete a customer |
| GET | `/api/orders` | List WooCommerce orders or labelled demo orders |
| GET | `/api/orders/:id` | Read an order or supported demo order details |
| GET/POST | `/api/communications` | List and create communication notes |
| GET/PUT | `/api/communications/:id` | Read and update a communication |
| GET | `/api/dashboard/summary` | Real customer/communication statistics and recent records; order totals come from `/api/orders` |

## Scripts

| Command | Directory | Description |
|---|---|---|
| `npm run dev` | project root | Start backend and frontend |
| `npm run dev:backend` | project root | Start Express with watch mode |
| `npm run dev:frontend` | project root | Start Vite |
| `npm start` | `backend/` | Start Express |
| `npm run build` | `frontend/` | Build frontend production assets |
