# Data models and behavior

[Back to the main README](../README.md) · [API reference](api.md)

All five Mongoose schemas use timestamps, so stored records include
`createdAt` and `updatedAt`. ObjectId references connect users, categories,
transactions, budgets, and goals.

## Entity relationship diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string userCode UK
        string firstName
        string lastName
        string email UK
        string password
        enum role
        enum status
        string currency
        date createdAt
        date updatedAt
    }

    CATEGORY {
        ObjectId _id PK
        string name UK
        enum type
        string icon
        boolean isActive
        date createdAt
        date updatedAt
    }

    TRANSACTION {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId categoryId FK
        enum type
        number amount
        date date
        string note
        ObjectId savingsGoalId FK
        date createdAt
        date updatedAt
    }

    BUDGET {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId categoryId FK
        number amount
        number month
        number year
        date createdAt
        date updatedAt
    }

    SAVINGS_GOAL {
        ObjectId _id PK
        ObjectId userId FK
        string goalName
        number targetAmount
        number currentAmount
        date targetDate
        enum status
        date createdAt
        date updatedAt
    }

    USER ||--o{ TRANSACTION : owns
    USER ||--o{ BUDGET : owns
    USER ||--o{ SAVINGS_GOAL : owns
    CATEGORY ||--o{ TRANSACTION : classifies
    CATEGORY ||--o{ BUDGET : limits
    SAVINGS_GOAL o|--o{ TRANSACTION : receives
```

`ObjectId` fields are Mongoose references rather than embedded subdocuments.
The application looks up the referenced records with `populate()` or by using
the referenced ID in service queries.

## Cardinality and constraints

| Relationship | Cardinality | Constraint and behavior |
| --- | --- | --- |
| User → Transaction | One-to-many | `Transaction.userId` is required |
| User → Budget | One-to-many | `Budget.userId` is required |
| User → SavingsGoal | One-to-many | `SavingsGoal.userId` is required |
| Category → Transaction | One-to-many | `Transaction.categoryId` is required |
| Category → Budget | One-to-many | `Budget.categoryId` is required |
| SavingsGoal → Transaction | One-to-many | Optional `Transaction.savingsGoalId` for a `SAVINGS` transaction |
| User + Category + month + year | One unique budget | A compound unique index prevents duplicates |

No foreign-key cascade is configured in MongoDB/Mongoose. The application
preserves financial records when users or categories are soft-deactivated.

## User

| Field | Type / behavior |
| --- | --- |
| `userCode` | Unique generated code (`USR-` prefix plus UUID) |
| `firstName`, `lastName` | Required trimmed strings |
| `email` | Required, unique, lowercased, trimmed |
| `password` | Required; registration stores a bcrypt hash |
| `role` | `ADMIN` or `USER`; defaults to `USER` |
| `status` | `ACTIVE` or `INACTIVE`; defaults to `ACTIVE` |
| `currency` | Defaults to `INR` |

The authentication service hashes passwords with bcryptjs (10 salt rounds)
and returns no password field from registration/login responses.
User-management responses also exclude the password hash. Account deletion is
a soft delete that changes `status` to `INACTIVE`, preserving the user's
financial records.

## Category

| Field | Type / behavior |
| --- | --- |
| `name` | Required, trimmed, unique |
| `type` | Required: `INCOME`, `EXPENSE`, or `SAVINGS` |
| `icon` | Required string |
| `isActive` | Boolean; defaults to `true` |

Category deletion is a soft delete: the record remains in MongoDB with
`isActive: false`. Normal category listing returns only active records;
administrators can retrieve all records through the category management
endpoint and reactivate inactive categories. Category service operations are
global rather than scoped to a user.

### Suggested starter categories

The following is a suggested starter taxonomy, not an automatically applied
database migration. Add categories through the admin screen or to the
development seed file as appropriate for the environment. The `type` values
must match the model enum, and category names must be unique.

| Type | Suggested categories |
| --- | --- |
| `INCOME` | Salary, Freelance, Business Income, Investment Returns, Other Income |
| `EXPENSE` | Housing, Food, Transport, Utilities, Healthcare, Shopping, Education, Entertainment, Insurance, Travel, Subscriptions, Other Expense |
| `SAVINGS` | Emergency Fund, Investment, Retirement, Other Savings |

The current development seed contains four active records—Salary, Food,
Transport, and Investment. It does not contain the full suggested list.

## Transaction

| Field | Type / behavior |
| --- | --- |
| `userId` | Required reference to User |
| `categoryId` | Required reference to Category |
| `type` | Required: `INCOME`, `EXPENSE`, or `SAVINGS` |
| `amount` | Required number; schema minimum is `0` (create validation minimum is `1`) |
| `date` | Required date |
| `note` | Optional trimmed string |
| `savingsGoalId` | Optional SavingsGoal reference; used only by `SAVINGS` transactions |

List and detail reads populate category name/type/icon. Transaction ownership
is enforced by including the authenticated user's ID in service lookups and
mutations. The list operation supports paging, filtering, and sorting; query
values are not currently validated by a dedicated validator chain.

## Budget

| Field | Type / behavior |
| --- | --- |
| `userId` | Required reference to User |
| `categoryId` | Required reference to Category |
| `amount` | Required number, minimum `1` |
| `month` | Required integer, 1–12 |
| `year` | Required integer |

A unique compound index prevents duplicate budgets for the same
user/category/month/year combination. Budget listing and record-level
operations are scoped to the current user.

## Savings goal

| Field | Type / behavior |
| --- | --- |
| `userId` | Required reference to User |
| `goalName` | Required trimmed string |
| `targetAmount` | Required number, minimum `1` |
| `currentAmount` | Number, defaults to `0` |
| `targetDate` | Required date |
| `status` | `ACTIVE` or `COMPLETED`; defaults to `ACTIVE` |

When a linked savings transaction is created, edited, moved, unlinked, or
deleted, the transaction service aggregates all `SAVINGS` transactions with that
goal ID and updates `currentAmount`. The goal status becomes `COMPLETED` when
`currentAmount >= targetAmount`; otherwise it remains `ACTIVE`. Direct
`currentAmount` updates are not exposed by the goal API.

## Relationships and ownership

- A user has their own transactions, budgets, and savings goals.
- Each transaction and budget refers to a category.
- Categories are shared records in current service logic rather than
  user-owned records.
- Dashboard calculations use the authenticated user's records.
- Budget utilization currently sums all matching expense transactions for a
  category; it does not apply the budget's month/year to the calculation.

## Using the models

Import a model from `src/models` and use normal Mongoose operations. Always
resolve or verify a referenced model ID before creating a dependent document.

```js
const mongoose = require("mongoose");
const User = require("../models/User.model");
const Category = require("../models/Category.model");
const Transaction = require("../models/Transaction.model");

const user = await User.findById("665f1a2b3c4d5e6f7890abca");
const category = await Category.findOne({
  name: "Food",
  isActive: true,
});

const transaction = await Transaction.create({
  userId: user._id,
  categoryId: category._id,
  type: "EXPENSE",
  amount: 1250,
  date: new Date("2026-11-08T13:30:00.000Z"),
  note: "Groceries",
});
```

Example ownership-scoped query:

```js
const transactions = await Transaction.find({
  userId: authenticatedUserId,
})
  .populate("categoryId", "name type icon")
  .sort({ date: -1 });
```

For budgets, include the user, category, month, and year; the unique compound
index rejects the same combination a second time:

```js
const budget = await Budget.create({
  userId: authenticatedUserId,
  categoryId: category._id,
  amount: 12000,
  month: 11,
  year: 2026,
});
```

For a goal, Mongoose defaults `currentAmount` to `0` and `status` to `ACTIVE`:

```js
const goal = await SavingsGoal.create({
  userId: authenticatedUserId,
  goalName: "Emergency Fund",
  targetAmount: 100000,
  targetDate: new Date("2027-03-31T00:00:00.000Z"),
});
```

Prefer API endpoints for application code. Pass a JWT in
`Authorization: Bearer <token>` and send JSON dates in ISO 8601 format.

## Sample JSON and seeding

The complete development data set is at
[`src/scripts/sample-seed.json`](../src/scripts/sample-seed.json). It uses
`key`, `userKey`, and `categoryKey` values for readable cross-references.
These logical keys are not stored in MongoDB; the seeder replaces them with
Mongoose ObjectIds while creating dependent records.

The JSON structure contains five top-level arrays:

```text
users
categories
transactions
budgets
savingsGoals
```

The file includes a normal user and an administrator, plus categories,
transactions, budgets, and goals. Passwords in the JSON are development-only
plain text; the seeder hashes them with bcrypt before storing.

A typical transaction entry uses references resolved by the seeder:

```json
{
  "userKey": "demo-user",
  "categoryKey": "food",
  "type": "EXPENSE",
  "amount": 1250,
  "date": "2026-11-08T13:30:00.000Z",
  "note": "Groceries"
}
```

### Run the seed

1. Copy `.env.example` to `.env` if needed.
2. Set `MONGO_URI` to a disposable development database.
3. Set `NODE_ENV` to anything other than `production`.
4. Run:

```bash
npm run seed
```

The seeder:

1. Reads `src/scripts/sample-seed.json`.
2. Connects to `MONGO_URI`.
3. Drops the entire configured database.
4. Creates users with bcrypt-hashed passwords.
5. Creates categories and stores their generated ObjectIds.
6. Resolves `userKey` and `categoryKey` values and creates all dependent
   transactions, budgets, and goals.
7. Disconnects after success or failure.

**Warning:** `npm run seed` is destructive. It drops the database named by
`MONGO_URI`, so never point it at production or any database that must be
preserved. Seeding is explicitly blocked when `NODE_ENV=production`.

### Extend sample data

To add a category, append an object with a unique `key`, `name`, `type`, `icon`,
and `isActive` to `categories`.

To add a transaction, append an object under `transactions` using keys that
already exist in `users` and `categories`. Use an ISO 8601 date and a non-negative
amount.

The seeder must create referenced records before dependent records. It already
orders the operation as users, categories, transactions, budgets, then goals.
Adding a new model or relationship requires updating both `sample-seed.json`
and `src/scripts/seed.js`.

## Persistence considerations

The application expects a MongoDB URI in `MONGO_URI`. Do not directly expose
database credentials in source code or docs. Schema timestamps are enabled
across the models. Unique constraints are used for user email/user code,
category name, and the budget composite key.
