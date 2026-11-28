# SmartCRM

AI-powered customer relationship management for a WooCommerce store. The dashboard currently includes SQLite-backed customer CRUD. WooCommerce sync and the AI assistant are not connected yet.

The approved product will eventually include customer management, order tracking, internal follow-ups, WooCommerce REST sync, signed WooCommerce webhooks, and an AI support draft that an admin can edit, approve, or reject. None of that behavior is implemented yet. SmartCRM does not send email or SMS, and it does not write data back to WooCommerce.

## Layout

```text
smartcrm/
  frontend/     React, Vite, and Tailwind CSS
  backend/      Node.js, Express, and SQLite
  docs/         Setup and later design notes
```

`frontend` and `backend` are the only app directories. There is no `client` or `server` package.

## Prerequisites

- Node.js 22.13 or newer (the backend uses the built-in `node:sqlite` module)
- npm

## Setup

From this directory:

```bash
npm run install:all
Copy-Item backend/.env.example backend/.env
npm run dev
```

`Copy-Item` is the PowerShell command. On macOS or Linux, use `cp backend/.env.example backend/.env`.

| URL | Process |
|---|---|
| http://localhost:5173 | Vite frontend |
| http://localhost:4000/api/health | Express health check |

The frontend dev server proxies `/api` to port 4000. Open http://localhost:5173 for the dashboard. Backend status remains at http://localhost:4000/api/health.

More detail is in [docs/setup.md](docs/setup.md).

## Environment variables

Defined in `backend/.env`. Empty values are valid for this stage.

| Variable | Required now | Meaning |
|---|---|---|
| `PORT` | No (default 4000) | Backend listen port |
| `CLIENT_ORIGIN` | No (default `http://localhost:5173`) | CORS origin for the Vite app |
| `SQLITE_PATH` | No (default `./data/smartcrm.sqlite`) | SQLite file path, relative to `backend/` |
| `WC_STORE_URL` | No | Store base URL for a later REST client |
| `WC_CONSUMER_KEY` | No | WooCommerce consumer key |
| `WC_CONSUMER_SECRET` | No | WooCommerce consumer secret |
| `WEBHOOK_SECRET` | No | Secret for a later HMAC-SHA256 check of `X-WC-Webhook-Signature` |
| `AI_BASE_URL` | No | OpenAI-compatible API base URL |
| `AI_API_KEY` | No | AI provider key |
| `AI_MODEL` | No | Model name used for tool calling |

`GET /api/health` reports `woocommerceConfigured`, `webhookConfigured`, and `aiConfigured`. Each flag is true only when every variable in that group is non-empty. Missing keys do not stop the server.

## Scripts

| Command | Where | What it does |
|---|---|---|
| `npm run install:all` | `smartcrm/` | Installs root, backend, and frontend dependencies |
| `npm run dev` | `smartcrm/` | Starts backend and frontend together |
| `npm run dev:backend` | `smartcrm/` | Express with `node --watch` |
| `npm run dev:frontend` | `smartcrm/` | Vite on port 5173 |
| `npm start` | `backend/` | Express without file watching |
| `npm run build` | `frontend/` | Production frontend bundle in `frontend/dist` |

## API available in this stage

| Method | Path | Response |
|---|---|---|
| GET | `/api/health` | `{ ok, service, database, woocommerceConfigured, webhookConfigured, aiConfigured }` |
| GET | `/api/customers` | Returns all customers, ordered by name |
| GET | `/api/customers/:id` | Returns one customer |
| POST | `/api/customers` | Creates a customer |
| PUT | `/api/customers/:id` | Updates a customer |
| DELETE | `/api/customers/:id` | Deletes a customer |
| GET | `/api/orders` | Returns WooCommerce orders or clearly labelled demo orders |
| GET | `/api/orders/:id` | Returns one WooCommerce order or matching demo order details |
| GET | `/api/dashboard/stats` | Returns real SQLite customer and pending follow-up counts |

`database` is `connected` when the SQLite file opens and `SELECT 1` succeeds. The `customers` and `communications` tables are initialized automatically on startup.

## WooCommerce and AI

Integration code is intentionally absent. The env file reserves the variable names so later stages can add REST sync, webhook verification, and tool calling without renaming configuration.

Webhook verification, when it is added, will use the raw request body and `X-WC-Webhook-Signature` (base64 HMAC-SHA256 with `WEBHOOK_SECRET`). This stage does not accept webhook traffic.

## Change log

### Stage 0 — Development environment

Created the `smartcrm` workspace and confirmed the frontend and backend start. SQLite opens an empty database file. No CRM tables, WooCommerce client, or AI client were added.

| Path | Change |
|---|---|
| `package.json` | Root scripts to install and run both apps with `concurrently` |
| `.gitignore` | Ignores `node_modules`, `dist`, `.env`, and SQLite database files |
| `README.md` | Setup, environment, scripts, and this change log |
| `docs/setup.md` | Step-by-step environment notes |
| `backend/package.json` | Express app package, ESM, `dev` and `start` scripts |
| `backend/.env.example` | Documented environment variables |
| `backend/.env` | Local defaults created from the example. Gitignored |
| `backend/src/db.js` | Opens the SQLite file with Node's built-in `node:sqlite` driver. Creates the data directory. Does not create tables |
| `backend/src/index.js` | CORS, JSON parsing, SQLite status, and `GET /api/health` |
| `frontend/package.json` | React, Vite, and Tailwind package |
| `frontend/index.html` | Vite entry document |
| `frontend/vite.config.js` | Dev server on 5173 and `/api` proxy to port 4000 |
| `frontend/tailwind.config.js` | Tailwind content paths |
| `frontend/postcss.config.js` | Tailwind and Autoprefixer |
| `frontend/src/main.jsx` | React root |
| `frontend/src/index.css` | Tailwind directives |
| `frontend/src/App.jsx` | Setup page that displays the health check |

### Stage 1 — Sample dashboard

Replaced the setup screen with a responsive CRM shell. Navigation is client-side and the figures come from `frontend/src/data/sampleData.js`. Vite, Tailwind, and the backend were left as they were.

| Path | Change |
|---|---|
| `frontend/src/App.jsx` | Routes `/`, `/customers`, `/orders`, and `/communications` |
| `frontend/src/components/Layout.jsx` | Sidebar, mobile menu, and page frame |
| `frontend/src/components/StatusBadge.jsx` | Shared status pill |
| `frontend/src/pages/Dashboard.jsx` | Overview cards, recent orders, recent activity |
| `frontend/src/pages/Customers.jsx` | Searchable customer table |
| `frontend/src/pages/Orders.jsx` | Filterable order table |
| `frontend/src/pages/Communications.jsx` | Internal notes, workflows, and support drafts |
| `frontend/src/data/sampleData.js` | Temporary customers, orders, and activity |
| `frontend/src/lib/format.js` | Currency and initials helpers |

Dependency lockfiles are produced by npm and are not listed row by row.
