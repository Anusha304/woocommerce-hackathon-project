# SmartCRM setup

## Prerequisites

- Node.js 22.13 or newer
- npm

## Install and configure

From the `smartcrm` project directory:

```powershell
npm run install:all
Copy-Item backend/.env.example backend/.env
npm run dev
```

The app starts Vite at http://localhost:5173 and Express at http://localhost:4000.

Configure `WC_STORE_URL`, `WC_CONSUMER_KEY`, and `WC_CONSUMER_SECRET` in `backend/.env` to load real orders. Leave them empty to use labelled demo orders. Secrets stay on the backend. HTTPS certificate trust is relaxed only for local `.local` development hosts.

SQLite uses `backend/data/smartcrm.sqlite` by default. Customers and communications tables are initialized automatically; the communication schema is migrated to include follow-up dates.

## Communication records

Communications are customer-linked internal notes and have a type (Email, Phone, or WhatsApp), optional subject and follow-up date, and Pending/Completed status. The selected type is classification only; this project does not send email, phone, or WhatsApp messages.

## Validation

```powershell
npm run build --prefix frontend
```

API health can be checked at http://localhost:4000/api/health. All frontend API requests use the Vite `/api` proxy.

## Render and Vercel deployment

The repository-root `render.yaml` defines the backend service from `smartcrm/backend`, uses Render's automatically assigned `PORT`, and mounts a persistent disk at `/var/data` for SQLite. Its Starter plan is necessary for persistent storage. The database creates its parent directory at startup.

1. Create a Render Blueprint from the repository and set `CLIENT_ORIGIN` to your exact Vercel origin. For more than one allowed frontend origin, use a comma-separated list.
2. Set the Vercel project Root Directory to `smartcrm/frontend`. Set `VITE_API_URL` to the deployed Render service origin (for example `https://your-service.onrender.com`), not including `/api` or a trailing slash. Redeploy after setting it.
3. For live WooCommerce orders, configure `WC_STORE_URL`, `WC_CONSUMER_KEY`, and `WC_CONSUMER_SECRET` as Render backend environment variables. These are optional; without all three, SmartCRM continues to use labelled demo orders.

Render's Blueprint sets `NODE_VERSION=22.13.0` and `SQLITE_PATH=/var/data/smartcrm.sqlite`. `CLIENT_ORIGIN` and Vercel's `VITE_API_URL` are the required values you provide. Render sets `PORT` automatically. Do not expose WooCommerce credentials to the frontend.
