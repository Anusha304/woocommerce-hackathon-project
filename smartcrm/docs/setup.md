# Development setup

This stage prepares the SmartCRM development environment. The backend opens a SQLite file and does not create application tables. Customer management, orders, WooCommerce calls, webhooks, and the AI assistant are later work.

## Prerequisites

- Node.js 22.13 or newer, so `node:sqlite` is available
- npm

## Install

From the `smartcrm` directory:

```bash
npm run install:all
```

That installs the workspace runner, the backend, and the frontend.

## Environment

Copy the example env file and leave the later-stage keys empty until those features are built:

```bash
cp backend/.env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

| Variable | Purpose at this stage |
|---|---|
| `PORT` | Express port. Default `4000`. |
| `CLIENT_ORIGIN` | Origin allowed by CORS. Default `http://localhost:5173`. |
| `SQLITE_PATH` | SQLite file relative to `backend/`. Default `./data/smartcrm.sqlite`. The file is created on startup and is gitignored. |
| `WC_STORE_URL`, `WC_CONSUMER_KEY`, `WC_CONSUMER_SECRET` | Reserved. Health reports whether all three are non-empty. |
| `WEBHOOK_SECRET` | Reserved for HMAC webhook verification. |
| `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` | Reserved. Health reports whether all three are non-empty. |

The frontend talks to the backend through the Vite proxy. There is no `VITE_` API URL in this stage. Requests to `/api/*` from `http://localhost:5173` are forwarded to `http://localhost:4000`.

## Run

From `smartcrm`:

```bash
npm run dev
```

Or run the processes separately:

```bash
npm run dev:backend
npm run dev:frontend
```

- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/api/health

`GET /api/health` returns JSON:

```json
{
  "ok": true,
  "service": "smartcrm-backend",
  "woocommerceConfigured": false,
  "webhookConfigured": false,
  "aiConfigured": false,
  "database": "connected"
}
```

The dashboard at http://localhost:5173 uses the existing CRM layout. The Customers page calls `/api/customers` through the Vite proxy. Request `GET /api/health` directly, or through the Vite proxy at http://localhost:5173/api/health, to confirm the backend. A failed request means the backend is not running or the proxy target is wrong.

## Production start (backend only)

```bash
npm start --prefix backend
```

The frontend production bundle is built with:

```bash
npm run build --prefix frontend
```

Serving that bundle is not part of this stage. Day-to-day development uses the Vite dev server.
