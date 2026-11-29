# Backend deployment guide

This guide deploys the WealthTrack API to Render and connects it to MongoDB
Atlas. The frontend is deployed separately; see the frontend
[deployment guide](../../wealthtrack/docs/deployment-guide.md) for the complete
Netlify and Render setup.

## 1. Prerequisites

- A GitHub account.
- A MongoDB Atlas account.
- Render account access to create a Web Service.
- The production frontend origin, such as `https://your-site.netlify.app`.
- Node.js 22 LTS and npm for local verification.

Keep `.env` and all credentials out of GitHub. The backend repository must
contain `package.json` at its root. If the backend has not been pushed yet,
create a separate backend repository and push the contents of `backend/` to
that repository root. Do not initialize a new Git repository if one already
exists.

## 2. Verify the backend locally

From the backend project directory:

```powershell
npm ci
```

Create `.env` from `.env.example`, configure a development MongoDB URI and a
private JWT secret, and start the API:

```powershell
Copy-Item .env.example .env
npm run dev
```

Verify that `http://localhost:5000/health` returns a successful response and
that `http://localhost:5000/api-docs` opens Swagger UI. Do not use production
credentials in a local `.env` file.

## 3. Publish the backend to GitHub

1. Create an empty GitHub repository for the backend. Do not initialize it
   with a README, license, or `.gitignore`.
2. From PowerShell, open the backend directory. If this directory is not
   already a Git repository, initialize it:

   ```powershell
   Set-Location "C:\path\to\FinalProject\backend"
   git init
   git add .gitignore .env.example package.json package-lock.json server.js README.md src docs
   git status --short
   ```

3. Review the staged file list. Confirm `.env`, `node_modules/`, and `logs/`
   are not included. The backend `.gitignore` excludes these paths; `.env.example`
   contains placeholders only.
4. Commit and push the backend source:

   ```powershell
   git commit -m "Prepare WealthTrack backend for deployment"
   git branch -M main
   git remote add origin "https://github.com/<account>/<backend-repository>.git"
   git push -u origin main
   ```

   Replace the URL with the empty repository you created. If the backend
   already has a Git repository and remote, do not run `git init` or add
   another remote; use that repository's normal commit and push workflow.

## 4. Create the production MongoDB database

1. In MongoDB Atlas, create a project and cluster. Choose a region near the
   Render service.
2. Under **Database Access**, create a database user with a strong,
   unique password. This database user is separate from your Atlas account.
3. Under **Network Access**, plan to allow the Render service's outbound IP
   ranges. You can finish this allowlist after creating the Render service and
   finding its outbound ranges in the service dashboard.
4. Choose **Connect** for the cluster and copy the application connection
   string. Set the database name to a dedicated production database, for
   example `wealthtrack`.
5. URL-encode special characters in the database username or password.
   Keep the completed connection string private; it will be entered into
   Render as `MONGO_URI`.

Do not allow `0.0.0.0/0` for a production database. Add the outbound IP ranges
required by the Render service instead.

## 5. Create the Render Web Service

1. In Render, choose **New** → **Web Service**.
2. Connect the GitHub account and select the backend repository and deployment
   branch.
3. Configure the service:

   | Setting | Value |
   | --- | --- |
   | Runtime | Node |
   | Root directory | Leave blank when `package.json` is at repository root |
   | Build command | `npm ci` |
   | Start command | `npm start` |
   | Health check path | `/health` |

4. If the backend is inside a monorepo instead, set the root directory to the
   backend folder and confirm Render runs the commands from that directory.
5. Create the service. In its dashboard, note the outbound IP ranges Render
   provides for the service and add those ranges to the Atlas project's
   **Network Access** allowlist.

## 6. Configure Render environment variables

In the Render service, open **Environment** and add these variables. Enter
secret values directly in Render; do not commit them or place them in frontend
variables.

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | The Atlas connection string for the production database |
| `JWT_SECRET` | A new, private random secret |
| `JWT_EXPIRES_IN` | `1d` |
| `CORS_ORIGINS` | Exact frontend origin(s), comma-separated, with no trailing slash |

Generate a secret locally in PowerShell:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copy the result into Render's `JWT_SECRET` setting. Do not use the example
value in `.env.example`.

Render supplies `PORT` at runtime; leave it unset unless Render's instructions
require otherwise. Do not set a fixed port such as `5000` for production.
`CORS_ORIGINS` must contain the browser origin, not the API URL or an origin
with a path. If both a Netlify subdomain and a custom frontend domain are used,
include both origins separated by commas.

## 7. Deploy and verify the API

1. Save the environment variables and trigger a deploy, or wait for the
   automatic deploy after the GitHub push.
2. Open the Render service's **Logs**. Confirm that it connects to MongoDB and
   starts listening without startup errors.
3. Copy the service's HTTPS URL, for example
   `https://wealthtrack-api.onrender.com`.
4. Open `https://<render-service>/health`. It should return JSON with
   `"success": true`.
5. Open `https://<render-service>/api-docs` and confirm Swagger UI loads.
6. If startup fails, check the Render logs, `MONGO_URI`, Atlas database
   credentials, and the Atlas network allowlist before redeploying.

The API is mounted under `/api/v1`; the health check and Swagger UI are outside
that prefix.

## 8. Connect and test the frontend

In the Netlify site environment settings, configure:

| Name | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<render-service>/api/v1` |

Replace the example host with the Render HTTPS hostname. Do not add a trailing
slash. Trigger a new Netlify deploy because Vite embeds this value into the
frontend build. Confirm that the exact Netlify/custom-domain origins are also
listed in Render's `CORS_ORIGINS`, then redeploy the backend if that setting
changed.

Open the deployed site and verify registration, login, and an authenticated
API request. Browser developer tools should show no CORS failures. The
database is initially empty, so financial pages have no records until users
create them.

## 9. Provision the first administrator and categories

Registration creates `USER` accounts. There is no public admin-bootstrap
endpoint.

1. Register the trusted owner account through the deployed frontend.
2. In Atlas **Data Explorer**, open the production database's `users`
   collection and find the document for that exact account.
3. Change only that verified account's `role` field from `USER` to `ADMIN`.
   Do not modify its password hash or other fields.
4. Sign out and sign in again so the frontend receives the administrator role.
5. Open **Admin Dashboard → Categories** and create the shared categories the
   deployment needs. Use a unique name, one of `INCOME`, `EXPENSE`, or
   `SAVINGS`, and an icon value. The regular category selectors show active
   categories; the admin manager can view and reactivate inactive categories.
6. See the [data model guide](data-models.md) for suggested starter category
   names. These are suggestions and are not automatically inserted into a
   production database.

Never run `npm run seed` against production. The seed script drops the database
configured by `MONGO_URI` and is intentionally blocked when
`NODE_ENV=production`.

## 10. Ongoing operations

- Push backend changes to the connected branch; Render redeploys the service.
- After changing `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, or
  `CORS_ORIGINS`, save the new Render environment settings and redeploy.
- Use Atlas backups and verify that a restore works before relying on
  production data.
- Review Render deploy logs and Atlas monitoring regularly.
- Keep the API on HTTPS and restrict Atlas network access to the Render
  service's required outbound IP ranges.
- Do not commit `.env`, MongoDB credentials, JWT secrets, or production data.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Render deploy fails during install | Confirm the repository/root directory contains `package.json` and the build command is `npm ci`. |
| Service fails its health check | Confirm the start command is `npm start`, the health path is `/health`, and Render logs show a successful startup. |
| MongoDB connection times out | Check Atlas Network Access for the Render outbound IP ranges and confirm `MONGO_URI` points to the intended cluster/database. |
| MongoDB authentication fails | Check the Atlas database username/password in `MONGO_URI`; URL-encode special characters. |
| Browser reports a CORS error | Set `CORS_ORIGINS` to the exact frontend origin(s), without paths or trailing slashes, then redeploy the backend. |
| Login fails after changing the JWT secret | Sign in again; changing `JWT_SECRET` invalidates tokens signed with the previous secret. |
| Category selectors are empty | Create active categories in **Admin Dashboard → Categories**. New databases are not automatically populated. |
