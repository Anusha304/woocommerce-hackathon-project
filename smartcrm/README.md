# SmartCRM

A lightweight customer workspace for WooCommerce stores. SmartCRM brings customer records, order tracking, and internal follow-up notes into one responsive dashboard.

## Features

- **Customers:** Search, add, view, edit, and delete customer records.
- **WooCommerce orders:** Load order lists and details through WooCommerce REST API v3. Filter orders by customer or ID, status, date range, and total.
- **Communications:** Record customer-linked notes with Email, Phone, or WhatsApp labels, follow-up dates, and Pending/Completed status. SmartCRM does not send messages.
- **Dashboard:** View customer and communication counts, recent activity, and WooCommerce order totals.
- **Demo order fallback:** Clearly labelled demo orders appear when WooCommerce is not configured or cannot be reached.
- **Local persistence:** Customer and communication tables are initialized in SQLite when the backend starts.


## Screenshots

### 1. Dashboard

Overview of customer activity, WooCommerce orders, and follow-ups.

**Sidebar Open**

![SmartCRM Dashboard - Sidebar Open](docs/screenshots/dashboard-2.png)

**Sidebar Closed**

![SmartCRM Dashboard - Sidebar Closed](docs/screenshots/dashboard-1.png)

### 2. Customer Management

Add, view, edit, search, and manage customer records.

![SmartCRM Customer Management](docs/screenshots/customers.png)

### 3. Order Tracking

View WooCommerce orders, apply filters, and explore order details.

![SmartCRM Order Tracking](docs/screenshots/orders.png)

### 4. Communications

Manage customer interactions, communication notes, and follow-up activities.

![SmartCRM Communications](docs/screenshots/communications.png)


## Tech stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 3 |
| Backend | Node.js, Express 4 |
| Database | SQLite via Node.js `node:sqlite` |
| Store integration | WooCommerce REST API v3 |

## Architecture

```text
Browser
  └─ React app (Vite :5173)
       └─ /api proxy
            └─ Express REST API (:4000)
                 ├─ SQLite: customers and communications
                 └─ WooCommerce REST API v3: orders
```

The WooCommerce credentials are read by the backend only. SQLite creates its tables at startup and adds the communication follow-up date column to existing databases when needed.

## Project structure

```text
smartcrm/
├── backend/
│   ├── config.js
│   ├── .env.example
│   └── src/
│       ├── db.js
│       ├── index.js
│       ├── routes/          # customers, communications, dashboard, orders
│       └── services/        # WooCommerce client and demo fallback
├── docs/
│   └── setup.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   └── pages/
│   ├── index.html
│   └── vite.config.js
├── package.json             # workspace scripts
└── README.md
```

## Requirements

- Node.js **22.13 or newer** (uses the built-in `node:sqlite` module)
- npm

## Installation and environment

Run these commands from the project directory:

```sh
npm run install:all
```

Create `backend/.env` from `backend/.env.example` if it does not already exist. In PowerShell:

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

On macOS or Linux, use `test -f backend/.env || cp backend/.env.example backend/.env`.

Edit `backend/.env` to configure the store. Leave the WooCommerce values blank to use labelled demo orders.

| Variable | Purpose |
|---|---|
| `PORT` | Backend port; defaults to `4000` |
| `CLIENT_ORIGIN` | Exact frontend origin(s) allowed by CORS, comma-separated; defaults to `http://localhost:5173` |
| `SQLITE_PATH` | SQLite file path, relative to `backend/`; defaults to `./data/smartcrm.sqlite` |
| `WC_STORE_URL` | WooCommerce store URL |
| `WC_CONSUMER_KEY` | WooCommerce REST API consumer key |
| `WC_CONSUMER_SECRET` | WooCommerce REST API consumer secret |
| `VITE_API_URL` | Frontend API origin; leave blank locally to use the Vite `/api` proxy |

Keep `backend/.env` private; it is ignored by Git. For LocalWP `.local` HTTPS development hosts, the certificate exception is limited to the WooCommerce request.

## Run and build

```sh
npm run dev
```

This starts the frontend at [http://localhost:5173](http://localhost:5173) and backend at [http://localhost:4000](http://localhost:4000). The frontend sends API requests through Vite's `/api` proxy.

Other project-root commands:

| Command | Purpose |
|---|---|
| `npm run dev:frontend` | Start Vite only |
| `npm run dev:backend` | Start Express in watch mode |
| `npm run build --prefix frontend` | Create the frontend production build |

Check backend and database status at [http://localhost:4000/api/health](http://localhost:4000/api/health).

## Deploy with Render and Vercel

The root `render.yaml` configures the Express service from `smartcrm/backend` and mounts a persistent SQLite disk at `/var/data`. The configured Starter plan is required for a Render persistent disk; do not use an ephemeral filesystem for customer and communication data.

1. Create the Render service from the repository Blueprint (`render.yaml`). Set `CLIENT_ORIGIN` to the exact Vercel production origin, such as `https://your-project.vercel.app`. Multiple allowed origins can be comma-separated.
2. Deploy the backend and copy its public service origin, such as `https://your-service.onrender.com`.
3. Create the Vercel project with **Root Directory** `smartcrm/frontend`. Set `VITE_API_URL` to the Render service origin (no trailing slash and no `/api` suffix), then deploy. Vercel builds with `npm run build` and serves `dist`; `vercel.json` supports direct navigation to frontend routes.
4. If using Vercel Preview deployments, add their exact origins to Render's `CLIENT_ORIGIN` and redeploy/restart the backend.

Deployment environment variables:

| Platform | Variable | Required/configuration |
|---|---|---|
| Render | `PORT` | Supplied automatically by Render; the backend reads it. Do not set a fixed port. |
| Render | `CLIENT_ORIGIN` | Required: exact Vercel origin(s), comma-separated. |
| Render | `SQLITE_PATH` | Set by the Blueprint to `/var/data/smartcrm.sqlite`; keep the Render disk mounted at `/var/data`. |
| Render | `NODE_VERSION` | Set by the Blueprint to `22.13.0`, required by the built-in `node:sqlite` module. |
| Vercel | `VITE_API_URL` | Required: the Render backend origin, without `/api` or a trailing slash. |

WooCommerce is optional. To use live orders, set `WC_STORE_URL`, `WC_CONSUMER_KEY`, and `WC_CONSUMER_SECRET` in the Render backend environment only. If they are absent, the labelled demo-order fallback remains available. Never put WooCommerce credentials in Vercel or `VITE_*` variables.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Backend, database, and WooCommerce configuration status |
| `GET` | `/api/customers?search=...` | List or search customers |
| `POST` | `/api/customers` | Create a customer |
| `GET` | `/api/customers/:id` | Get a customer |
| `PUT` | `/api/customers/:id` | Update a customer |
| `DELETE` | `/api/customers/:id` | Delete a customer |
| `GET` | `/api/orders?page=1&per_page=...&status=...` | List live or labelled demo orders |
| `GET` | `/api/orders/:id` | Get order details |
| `GET` | `/api/communications?status=...&search=...` | List or filter communication notes |
| `POST` | `/api/communications` | Create a communication note |
| `GET` | `/api/communications/:id` | Get a communication note |
| `PUT` | `/api/communications/:id` | Update a communication note |
| `GET` | `/api/dashboard/summary` | Customer and communication counts plus recent activity |

Order totals on the dashboard are loaded from `/api/orders`.

## Future improvements

- Add automated frontend and API testing.
- Introduce AI-powered response suggestions.
- Enable automated email and WhatsApp messaging.
- Add user authentication and role-based access.
- Support WooCommerce order creation and updates.
- Implement webhook-based data synchronization.
- Integrate payment processing.
- Improve accessibility and error handling.

