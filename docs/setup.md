# Setup and configuration

[Back to the main README](../README.md) · [Project overview](overview.md)

## Prerequisites

- Node.js and npm
- A MongoDB deployment accessible from the API process

## Install dependencies

From the backend project directory:

```bash
npm install
```

## Environment variables

Create a local `.env` file in the project root from the committed example:

```bash
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env`. Replace the
placeholder `JWT_SECRET` with a unique, high-entropy secret before running the
API. The real `.env` file is ignored by Git; only `.env.example` with safe
placeholder values should be committed.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `5000` |
| `NODE_ENV` | No | Runtime mode value |
| `MONGO_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | Yes for token lifetime configuration | JWT expiry option passed to the JWT utility |
| `CORS_ORIGINS` | No | Comma-separated browser origins allowed to call the API; unset allows any origin |

The committed `.env.example` contains this template:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/wealthtrack
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
# Optional; use the exact frontend origin(s), without a trailing slash.
# CORS_ORIGINS=http://localhost:5173
```

The environment configuration loads dotenv and exposes these variables to the
application. Database connectivity and signing/verification depend on
`MONGO_URI` and `JWT_SECRET` being configured correctly.

## Run the API

Development mode (automatic restart on changes):

```bash
npm run dev
```

Normal mode:

```bash
npm start
```

The process connects to MongoDB before binding the HTTP server. A database
connection failure is logged and terminates the process. The default HTTP
address is `http://localhost:5000`.

## Initial categories

Categories are stored in the shared MongoDB `categories` collection. A new
database has no categories until an administrator creates them or the
development seed is run. In the frontend, an administrator can open **Admin
Dashboard → Categories** to create, edit, activate, or deactivate category
records. Normal category selectors show active records only.

The sample seed currently creates four active development categories: Salary
(`INCOME`), Food (`EXPENSE`), Transport (`EXPENSE`), and Investment
(`SAVINGS`). See the [data model guide](data-models.md) for a broader suggested
starter list. `npm run seed` drops the configured database first; only use it
with a disposable development database.

## Useful URLs

| URL | Description |
| --- | --- |
| `http://localhost:5000/api-docs` | Swagger UI |
| `http://localhost:5000/api/v1` | Versioned API prefix (not a single endpoint) |

Swagger uses `API_BASE_URL` when configured, otherwise it detects Render's
`RENDER_EXTERNAL_URL`, and falls back to `http://localhost:5000` for local
development. `API_BASE_URL` should be the service origin or API base URL, for
example `https://wealthtrack-backend.onrender.com` or
`https://wealthtrack-backend.onrender.com/api/v1`.

## Security and operations notes

- Use a unique, high-entropy `JWT_SECRET` and protect it as a credential.
- Never commit `.env` or paste secrets into documentation or issue reports.
- Use HTTPS in deployed environments and restrict database network access.
- Set `CORS_ORIGINS` to the exact deployed frontend origin(s) in production.
  Leave it unset only for local development if unrestricted local origins are
  needed.
- Helmet, CORS, JSON parsing, compression, and Morgan logging are mounted by the
  Express application.
- Rate limiting is not currently wired into the application despite the
  dependency being installed.
- The application does not currently perform explicit startup validation of
  required environment variables; configure them before deployment.
- The logger utility is present, but not every startup/error path uses it.

## Scripts and validation status

| Command | Status |
| --- | --- |
| `npm start` | Starts `server.js` |
| `npm run dev` | Runs `server.js` through Nodemon |
| `npm run seed` | Drops and repopulates the development database with sample JSON data |
| `npm test` | Placeholder that exits with an error; no test suite is configured |
