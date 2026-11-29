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
