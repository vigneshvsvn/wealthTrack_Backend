# Project overview

[Back to the main README](../README.md)

## Purpose and capabilities

WealthTrack is a personal-finance API. Its current feature areas are:

- **Authentication and users** — user registration, login, a profile endpoint,
  and an admin-only endpoint.
- **Categories** — shared category records with administrator-only creation,
  editing, activation, and soft deactivation. Transaction-facing lists include
  active categories; the admin management list includes active and inactive
  categories.
- **Transactions** — create, list, retrieve, update, and delete income, expense,
  and savings records. Savings records can optionally link to a savings goal,
  and goal totals are recalculated automatically.
- **Budgets** — create, list, retrieve, update, delete, and calculate budget
  utilization.
- **Savings goals** — create, list, retrieve, update, and delete savings goals.
- **Dashboard** — transaction totals, monthly trends, high-spend categories,
  recent transactions, and net balance (`income - expense - savings`).

The route modules also contain Swagger/OpenAPI annotations. See the
[API reference](api.md) or the running [Swagger UI](http://localhost:5000/api-docs).

## Runtime and request flow

`server.js` loads the Express application and environment configuration,
connects to MongoDB, and only then starts the HTTP listener. The Express
application configures JSON parsing, CORS, Helmet, response compression, and
Morgan request logging; it mounts the API routers and centralized error
handler.

Typical resource request flow:

1. A route matches a path under `/api/v1`.
2. Authentication middleware validates bearer JWTs for protected endpoints.
3. Express-validator chains validate selected request bodies and parameters.
4. A controller extracts request values and calls the corresponding service.
5. A service applies business rules and interacts with Mongoose models.
6. The controller sends a JSON response; errors are forwarded to the central
   error middleware.

Some endpoints (for example transaction updates and transaction IDs) do not
currently have validator middleware attached. See the [API reference](api.md)
for the implemented route coverage.

## Layer responsibilities

| Layer | Location | Responsibility |
| --- | --- | --- |
| Process entry point | `server.js` | Connects to MongoDB and starts the server |
| Express application | `src/app.js` | Middleware, API mounts, Swagger UI, and error handling |
| Configuration | `src/config/` | Environment, database, JWT, and Swagger setup |
| Routes | `src/routes/` | Endpoint declarations and middleware composition |
| Controllers | `src/controllers/` | HTTP request extraction and response generation |
| Services | `src/services/` | Feature logic and database operations |
| Models | `src/models/` | Mongoose schemas and indexes |
| Validators | `src/validators/` | Request validation rules using express-validator |
| Middleware | `src/middlewares/` | Authentication, authorization, validation, and error responses |
| Utilities | `src/utils/` | API errors/responses, JWT helpers, async wrapper, and logger |

## API conventions

- API prefix: `/api/v1`
- Authentication: `Authorization: Bearer <JWT>`
- Typical success envelope: `{ "success": true, "message": "...", "data": ... }`
- Typical error envelope: `{ "success": false, "message": "..." }`
- Validation errors include an `errors` array.
- Resource creation generally returns `201`; reads and updates return `200`.
- Mongoose schemas use timestamps, providing `createdAt` and `updatedAt`.

Some services return additional top-level properties such as transaction
pagination. The endpoint-specific response shapes can therefore differ from
the typical envelope; consult the API reference and Swagger specification.

## Repository map

```text
server.js
src/
  app.js
  config/       # DB, environment, JWT, Swagger
  constants/    # Shared role values
  controllers/  # HTTP handlers per feature
  middlewares/  # Authentication, authorization, errors, validation
  models/       # User, Category, Transaction, Budget, SavingsGoal
  routes/       # Versioned feature routers
  scripts/      # Seed-related source (no npm seed script is configured)
  services/     # Feature and persistence logic
  utils/        # API response, errors, async wrapper, JWT, logger
  validators/   # Request rules
docs/           # Project documentation
```

## Current implementation boundaries

- `express-rate-limit` is present in dependencies, but no rate-limit middleware
  is currently mounted in the Express application.
- The package's `test` script is a placeholder rather than a test runner.
- The seed-related source does not currently provide a documented executable
  seed workflow.
- Category records are shared records in the current services; category CRUD is
  not scoped to the authenticated user. The category management-list endpoint
  is admin-only. Transactions, budgets, goals, and dashboard queries use the
  authenticated user's ID.

