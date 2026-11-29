# API reference

[Back to the main README](../README.md) · [Project overview](overview.md) ·
[Setup and configuration](setup.md)

## Base URL and conventions

Local base URL: `http://localhost:5000/api/v1`

Protected endpoints require:

```http
Authorization: Bearer <JWT>
```

Request and response bodies use JSON. IDs are MongoDB ObjectIds. The API's
typical errors use `{ "success": false, "message": "..." }`; request validation
errors include an `errors` array. Use the Swagger UI at
`http://localhost:5000/api-docs` for the generated OpenAPI view.

## Authentication

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register an account |
| `POST` | `/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/auth/profile` | Bearer JWT | Retrieve the authenticated profile |
| `GET` | `/auth/admin` | Bearer JWT + ADMIN role | Admin-only endpoint |

## Users

All user-management routes require a bearer token. Users may read, update, or
deactivate their own account. Administrators may also list and manage other
accounts. Passwords are hashed and never included in user responses. Deleting
an account sets its status to `INACTIVE`, preserving related financial records;
inactive accounts cannot log in or use existing tokens.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/users` | ADMIN | List users |
| `GET` | `/users/{id}` | Self or ADMIN | Retrieve a user |
| `PUT` | `/users/{id}` | Self or ADMIN | Update user fields |
| `DELETE` | `/users/{id}` | Self or ADMIN | Deactivate a user |

`PUT /users/{id}` accepts one or more of `firstName`, `lastName`, `email`,
`password`, and `currency`. Currency is a three-character code. Passwords must
be at least eight characters and contain uppercase, lowercase, and numeric
characters. Only administrators may set `role` or `status`. A duplicate email
returns `409 Conflict`; an empty update returns `400 Bad Request`.

### Register

`POST /auth/register`

```json
{
  "firstName": "Avery",
  "lastName": "Taylor",
  "email": "avery@example.com",
  "password": "a-long-password"
}
```

First and last names are required; email must be valid; password must be at
least eight characters. The password is hashed before persistence. A duplicate
email returns `409 Conflict`. Successful registration returns `201 Created`
with account identity fields (not the password).

### Login

`POST /auth/login`

```json
{
  "email": "avery@example.com",
  "password": "a-long-password"
}
```

Successful login returns `200 OK` with `data.token` and a user object. Invalid
credentials return `401 Unauthorized`.

## Categories

All category routes require a bearer token. Categories are shared across users
and are not scoped to the current user's ID.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/categories` | Any authenticated user | List active categories alphabetically |
| `GET` | `/categories/management` | ADMIN | List active and inactive categories alphabetically |
| `GET` | `/categories/{id}` | Any authenticated user | Retrieve a category by ID |
| `POST` | `/categories` | ADMIN | Create a category |
| `PUT` | `/categories/{id}` | ADMIN | Update category fields, including activation |
| `DELETE` | `/categories/{id}` | ADMIN | Soft-deactivate a category |

Create fields: `name`, `type`, and `icon`. `type` is one of `INCOME`,
`EXPENSE`, or `SAVINGS`; `icon` is a required string. Updates may include
`name`, `type`, `icon`, and `isActive`. Category names are unique. Duplicate
names return `409 Conflict`. Normal list consumers receive active categories;
administrators can review and reactivate inactive categories using the
management list and update endpoint. The single-category lookup returns the
record by ID, including an inactive record if its ID is known.

The backend does not automatically add the recommended taxonomy when an empty
database is created. Administrators create the categories needed by their
deployment. See the [data model guide](data-models.md) for a suggested starter
list.

## Transactions

All transaction routes require a bearer token. Transactions are scoped to the
authenticated user.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/transactions` | List the current user's transactions |
| `POST` | `/transactions` | Create a transaction |
| `GET` | `/transactions/{id}` | Retrieve a transaction |
| `PUT` | `/transactions/{id}` | Update a transaction |
| `DELETE` | `/transactions/{id}` | Delete a transaction |

Create payload:

```json
{
  "categoryId": "665f1a2b3c4d5e6f7890abcd",
  "type": "EXPENSE",
  "amount": 42.5,
  "date": "2026-11-09T12:00:00.000Z",
  "note": "Lunch",
  "savingsGoalId": null
}
```

The create validator requires `categoryId`, `type`, `amount`, and `date`;
`type` must be `INCOME`, `EXPENSE`, or `SAVINGS`, and `amount` must be at least
1. `note` is optional. `savingsGoalId` is optional and is valid only for a
savings transaction. When supplied, it must belong to the authenticated user.
Creating, editing, moving, unlinking, or deleting a linked savings transaction
recalculates the goal's `currentAmount` and `status`.

The list endpoint supports these query parameters:

| Parameter | Default | Description |
| --- | --- | --- |
| `page` | `1` | Page number |
| `limit` | `10` | Records per page |
| `type` | — | Filter by transaction type |
| `categoryId` | — | Filter by category |
| `from` | — | Inclusive lower transaction-date bound |
| `to` | — | Inclusive upper transaction-date bound |
| `sortBy` | `date` | Field used for sorting |
| `sortOrder` | `desc` | `asc` gives ascending order; other values sort descending |

The list response includes pagination metadata (`totalRecords`, `currentPage`,
`pageSize`, `totalPages`) and a `data` array. Category details are populated in
transaction reads and lists.

## Budgets

All budget routes require a bearer token. Budgets are scoped to the
authenticated user.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/budgets` | List the current user's budgets |
| `POST` | `/budgets` | Create a budget |
| `GET` | `/budgets/utilization` | Return budget utilization values |
| `GET` | `/budgets/{id}` | Retrieve a budget |
| `PUT` | `/budgets/{id}` | Update one or more budget fields |
| `DELETE` | `/budgets/{id}` | Delete a budget |

Create fields: `categoryId`, `amount`, `month` (1–12), and `year`. Updates
accept these fields optionally, but require at least one updatable field. Only
one budget per user/category/month/year is allowed; duplicates return
`409 Conflict`.

The current utilization implementation compares each budget against expense
transactions for its category and returns `category`, `budget`, `spent`,
`remaining`, and `utilization`. It currently does not limit those transactions
to the budget's month and year.

## Savings goals

All savings-goal routes require a bearer token. Goals are scoped to the
authenticated user.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/savings-goals` | List the current user's goals |
| `POST` | `/savings-goals` | Create a goal |
| `GET` | `/savings-goals/{id}` | Retrieve a goal |
| `PUT` | `/savings-goals/{id}` | Update goal details |
| `DELETE` | `/savings-goals/{id}` | Delete a goal |

Create fields: `goalName`, `targetAmount`, and `targetDate`. The goal name and
target date are required; target amount must be at least 1. Updates accept
those fields optionally and require at least one recognized field. The model
initializes `currentAmount` to `0` and `status` to `ACTIVE`; the current API
automatically recalculates `currentAmount` from linked `SAVINGS` transactions.
Directly updating `currentAmount` is not exposed.

## Dashboard

All dashboard endpoints require a bearer token. Results use the current user's
transaction and goal records.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard/summary` | Income, expense, savings, net balance, and goal counts |
| `GET` | `/dashboard/monthly-trend` | Monthly income and expense aggregates |
| `GET` | `/dashboard/top-spending-categories` | Up to five expense categories ranked by spend |
| `GET` | `/dashboard/recent-transactions` | Up to five most recently created transactions |

`netBalance` is calculated as `totalIncome - totalExpense - totalSavings`.

## Status codes

| Code | Common meaning |
| --- | --- |
| `200` | Read or update succeeded |
| `201` | Resource created |
| `400` | Request validation failed |
| `401` | Missing/invalid token or invalid credentials |
| `403` | Authenticated user lacks the required role |
| `404` | Requested record was not found |
| `409` | Duplicate account, category, or budget |
| `500` | Unhandled server error |

Endpoint behavior and validation middleware are not identical across all
routes. For the generated schemas and Swagger annotations, see the live
Swagger UI.
