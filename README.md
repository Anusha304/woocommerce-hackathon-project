# SmartCRM

A lightweight customer workspace for WooCommerce stores. SmartCRM brings customer records, order tracking, and internal follow-up notes into one responsive dashboard.

## Live Demo

**Website:** [SmartCRM Live Application](https://smartcrm-frontend-9blvpt00m-anushanaik2904-gmailcoms-projects.vercel.app)
**Demo Video:** [SmartCRM Demo](https://drive.google.com/file/d/1UaEDOsSbXVlP3gjyXPjGlFxa31s2fIb7/view?usp=sharing)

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

![SmartCRM Dashboard - Sidebar Open](smartcrm/docs/screenshots/Dashboard-2.png)

**Sidebar Closed**

![SmartCRM Dashboard - Sidebar Closed](smartcrm/docs/screenshots/Dashboard-1.png)

### 2. Customer Management

Add, view, edit, search, and manage customer records.

![SmartCRM Customer Management](smartcrm/docs/screenshots/Customers.png)

### 3. Order Tracking

View WooCommerce orders, apply filters, and explore order details.

![SmartCRM Order Tracking](smartcrm/docs/screenshots/Orders.png)

**Order Details**

![SmartCRM Order Details](smartcrm/docs/screenshots/order-detail.png)

### 4. Communications

Manage customer interactions, communication notes, and follow-up activities.

![SmartCRM Communications](smartcrm/docs/screenshots/Communications.png)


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

For LocalWP `.local` HTTPS development hosts, the certificate exception is limited to the WooCommerce request.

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

## Deployment

- **Frontend:** Deployed using Vercel.
- **Backend:** Deployed using Render.
- **Database:** SQLite.

Environment variables are configured separately in the deployment platforms.


## Future improvements

- Add automated frontend and API testing.
- Introduce AI-powered response suggestions.
- Enable automated email and WhatsApp messaging.
- Add user authentication and role-based access.
- Support WooCommerce order creation and updates.
- Implement webhook-based data synchronization.
- Integrate payment processing.
- Improve accessibility and error handling.

