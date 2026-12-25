# Payroll Management System

A payroll and workforce management demo with a React frontend and a starter Node.js/Express API, organized as an npm-workspaces monorepo.

## Project structure

```text
payroll-admin/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── auth/          # UI permission helpers
│   │   ├── components/    # Reusable UI grouped by domain
│   │   ├── context/       # Shared React state
│   │   ├── data/          # Demo data
│   │   ├── pages/         # Route-level screens
│   │   └── routes/
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── config/        # Environment and application config
│   │   ├── controllers/   # HTTP request/response handlers
│   │   ├── middleware/    # Cross-cutting Express middleware
│   │   ├── routes/        # Versioned API route definitions
│   │   ├── app.js         # Express app and middleware setup
│   │   └── server.js      # Listener and graceful shutdown
│   ├── prisma/
│   │   └── schema.prisma  # PostgreSQL schema and example Employee model
│   └── .env.example
├── package.json           # Workspace scripts
└── package-lock.json
```

Add domain-specific services, repositories, models, and request validators under `backend/src/` as those features are implemented. Keep controllers focused on HTTP concerns and business logic in services.

## Tech stack

- Frontend: React 18, Vite, Tailwind CSS, React Router
- Backend: Node.js ES modules, Express 5, Prisma ORM, PostgreSQL
- Security baseline: Helmet, CORS allowlist, JSON body limit, API rate limiting

## Getting started

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

To run the API in a second terminal:

```powershell
Copy-Item backend\.env.example backend\.env
```

Set `DATABASE_URL` in `backend\.env` to match your local PostgreSQL username, password, and database. Create the `payroll_admin` database if it does not exist, then initialize the schema and start the API:

```bash
npm run db:generate
npm run db:migrate --workspace=backend -- --name init
npm run api:dev
```

On startup, the API logs `PostgreSQL database connection established` before listening. If the connection fails, it logs the failure and does not start the API.

The API health endpoint is `http://localhost:5000/api/v1/health`; it returns `database: "connected"` when PostgreSQL is reachable. Employee and department CRUD endpoints are available under `/api/v1/employees` and `/api/v1/departments`. List endpoints accept `page` and `pageSize` query parameters and return pagination metadata. Use `npm run api` to start the backend without watch mode.

## Workspace scripts

```bash
npm run dev       # Start the Vite frontend
npm run build     # Build the frontend for production
npm run preview   # Preview the frontend production build
npm run lint      # Lint frontend and backend workspaces
npm run api:dev   # Start the API with Node watch mode
npm run api       # Start the API
npm run db:generate  # Generate Prisma Client
npm run db:migrate   # Create/apply a development migration
npm run db:deploy    # Apply migrations in production
npm run db:studio    # Open Prisma Studio
```

## Current limitations

The frontend still uses local demo data and is not connected to the API. The backend provides employee and department CRUD plus a database health check, but does not provide authentication, authorization, or payroll operations. The UI's client-side permission helpers are not a security boundary.
