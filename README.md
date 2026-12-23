# QuickSella

QuickSella is a web-based sales management system for organizing day-to-day operations in one place. It provides tools for product and inventory management, sales, purchasing, suppliers, expenses, reporting, and organization settings.

## Features

- **Dashboard** — overview of product activity and key metrics.
- **Medicines and inventory** — maintain product records, adjust stock, and review inventory and expiry information.
- **Sales** — record sales, track payments, and manage outstanding balances.
- **Purchases and suppliers** — manage supplier records and purchase history.
- **Customers** — access customer records.
- **Expenses and reports** — record business expenses and review operational reports.
- **Pharmacy settings** — save product name, phone number, and address to the backend.
- **Administration** — manage manager accounts and update administrator login credentials.
- **Authentication and roles** — separate administrator and manager access, with protected application routes.

## Technology

- **Frontend:** React, Vite, Tailwind CSS, React Router, TanStack Query, Zustand
- **Backend:** Node.js, Express, TypeScript, Mongoose, MongoDB
- **Validation:** Zod

## Requirements

- Node.js and npm
- A MongoDB database (local or hosted)

## Run locally

The frontend and backend run as separate applications. Start each in its own terminal.

### 1. Configure the backend

```powershell
cd backend
npm install
```

Create `backend/.env` with your local MongoDB connection string and a private JWT secret:

```dotenv
PORT=5000
CLIENT_URL=http://127.0.0.1:5173
MONGO_URI=mongodb://127.0.0.1:27017/
JWT_SECRET=replace-with-a-long-random-secret
```

Do not commit `.env` files or share production secrets. `CLIENT_URL` must match the browser origin serving the frontend.

Start the backend in development mode:

```powershell
npm run server
```

The API is served under `http://localhost:5000/api`. The root health endpoint is `http://localhost:5000/`.

### 2. Configure and run the frontend

In another terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```dotenv
VITE_BACKEND_URL=http://localhost:5000/api
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL printed by Vite (by default, `http://127.0.0.1:3000`). Sign in with an existing administrator or manager account.

## Production builds

Build the backend:

```powershell
cd backend
npm run build
npm start
```

Build and preview the frontend:

```powershell
cd frontend
npm run build
npm run preview
```

Set production environment variables for both applications before deployment. Configure the frontend's `VITE_BACKEND_URL` with the deployed API base URL (including `/api`) and the backend's `CLIENT_URL` with the deployed frontend origin.

## API overview

All application endpoints are under `/api`. Most pharmacy data routes require an authenticated administrator or manager.

| Route        | Purpose                                                                |
| ------------ | ---------------------------------------------------------------------- |
| `/auth`      | Login, session refresh/logout, and account administration              |
| `/products`  | product records, stock adjustments, inventory metrics, and expiry data |
| `/sales`     | Sales, payments, and sale records                                      |
| `/suppliers` | Supplier records                                                       |
| `/purchases` | Purchase records and payment status                                    |
| `/expenses`  | Pharmacy expense records                                               |
| `/reports`   | Pharmacy reports                                                       |
| `/settings`  | Read and update pharmacy contact details                               |

## Useful commands

| Directory  | Command          | Description                          |
| ---------- | ---------------- | ------------------------------------ |
| `frontend` | `npm run dev`    | Start the Vite development server    |
| `frontend` | `npm run build`  | Create the production frontend build |
| `frontend` | `npm run lint`   | Run ESLint                           |
| `backend`  | `npm run server` | Start the backend with file watching |
| `backend`  | `npm run build`  | Compile the TypeScript backend       |
| `backend`  | `npm start`      | Run the compiled backend             |

## Project layout

```text
PharmaFlow/
├── backend/
│   ├── config/          # Backend configuration
│   └── src/
│       ├── modules/     # API modules and data access
│       ├── common/      # Shared middleware and errors
│       └── utils/       # Validation and shared utilities
└── frontend/
    └── src/
        ├── components/  # Shared interface components
        ├── pages/       # Application pages
        ├── service/     # API client functions
        └── store/       # Client authentication state
```

## Security notes

- Keep `JWT_SECRET` private and use a strong, unique value outside local development.
- Do not commit environment files, access tokens, or database credentials.
- Use HTTPS and secure database credentials when deploying.
