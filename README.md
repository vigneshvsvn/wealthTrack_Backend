# WealthTrack Backend

WealthTrack is a REST API for personal finance tracking. The backend is built
with Node.js, Express 5, MongoDB, and Mongoose. It provides authentication,
categories, transactions, budgets, savings goals, and dashboard summaries.

This README is the entry point to the project's multi-page documentation:

- [Project overview and architecture](docs/overview.md)
- [API reference](docs/api.md)
- [Setup and configuration](docs/setup.md)
- [Data models and behavior](docs/data-models.md)
- [Production deployment to Render and MongoDB Atlas](docs/deployment.md)

## Quick start

### Requirements

- Node.js compatible with the installed dependencies
- npm
- A reachable MongoDB instance

### Install and run

```bash
npm install
npm run dev
```

For a normal start, use `npm start`. The API listens on port `5000` by default.
See [Setup and configuration](docs/setup.md) for environment variables and
local configuration.

Create your local environment file from the tracked template before starting:
`Copy-Item .env.example .env` (PowerShell) or `cp .env.example .env` (macOS/Linux),
then replace the placeholder JWT secret with a secure value.

### API documentation

When the server is running, Swagger UI is available at
[`http://localhost:5000/api-docs`](http://localhost:5000/api-docs). The API
base path is `/api/v1`.

## Available npm scripts

| Script | Purpose |
| --- | --- |
| `npm start` | Start the API with Node.js |
| `npm run dev` | Start the API with Nodemon |
| `npm run seed` | Replace the configured database with sample development data |
| `npm test` | Currently exits with “Error: no test specified”; no automated test suite is configured |

## Project layout

```text
server.js
src/
  app.js
  config/
  constants/
  controllers/
  middlewares/
  models/
  routes/
  scripts/
  services/
  utils/
  validators/
docs/
```

For request flow, layer responsibilities, and feature areas, see the
[project overview](docs/overview.md). For exact endpoint paths and common
payloads, see the [API reference](docs/api.md).

## Important notes

- All API routes are mounted under `/api/v1`; the Swagger UI is served at
  `/api-docs`.
- Most resource endpoints require a JWT bearer token. Registration and login
  are public.
- User account management is available under `/api/v1/users`; users can manage
  their own account, while listing and managing other accounts requires the
  ADMIN role. Account deletion deactivates the account and retains its records.
- Categories are shared MongoDB records. Administrators manage them from the
  frontend Admin Dashboard; user-facing category lists include active records
  only, while `GET /api/v1/categories/management` lets administrators review
  active and inactive records.
- Savings transactions can optionally link to one of the current user's goals
  by sending `savingsGoalId`. Linked goal `currentAmount` and `status` are
  recalculated when linked transactions are created, edited, moved, unlinked,
  or deleted.
- The application connects to MongoDB before it starts listening.
- Supply secrets and connection strings through environment variables; do not
  commit credentials.
- Database seeding is intentionally destructive: `npm run seed` drops the
  configured database before inserting sample records. Never run it against
  production or a database containing important data.
- This repository does not currently define an automated test suite.