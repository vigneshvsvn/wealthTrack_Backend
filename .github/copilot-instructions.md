# Project Overview

This project is a production-ready backend API built with:

- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- MVC Architecture
- REST API Design
- Swagger Documentation

The codebase must be clean, scalable, maintainable, and production-ready.

---

# Coding Standards

- Use CommonJS syntax (`require/module.exports`)
- Use async/await instead of promise chains
- Avoid callback-based code
- Follow DRY principles
- Follow SOLID principles where applicable
- Use meaningful variable and function names
- Keep functions small and focused
- Add comments only when necessary

---

# Project Structure

src/
├── config/
├── controllers/
├── services/
├── models/
├── routes/
├── middlewares/
├── validators/
├── utils/
├── docs/
├── app.js

server.js

Generate code only according to this architecture.

---

# MVC Rules

## Routes

Routes should only:

- Define endpoints
- Apply middleware
- Call controller methods

Do not write business logic inside routes.

Example:

```js
router.post("/login", authController.login);
```

## Controllers

Controllers should:

- Extract request data
- Call services
- Return HTTP responses

Do not write database queries inside controllers.

## Services

Services should:

- Contain business logic
- Handle validations
- Interact with models

Database operations should be performed here.

## Models

Models should contain:

- Mongoose schema
- Indexes
- Schema validations

---

# API Standards

All APIs must be versioned.

Example:

/api/v1/auth/login
/api/v1/auth/register
/api/v1/products

Responses must follow:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "Error message"
}
```

---

# Authentication Standards

Use:

- jsonwebtoken
- bcryptjs

Passwords must always be hashed before saving.

Use JWT Bearer Authentication.

Authorization header:

```http
Authorization: Bearer <token>
```

Protected routes must use auth middleware.

---

# Security Standards

Always use:

- helmet
- cors
- express-rate-limit

Generate secure middleware when required.

Never expose:

- passwords
- JWT secrets
- MongoDB credentials

Never hardcode secrets.

Always use:

```js
process.env
```

---

# Environment Variables

Use environment variables for:

- PORT
- MONGO_URI
- JWT_SECRET
- JWT_EXPIRES_IN

Never generate hardcoded secrets.

Example:

```js
process.env.JWT_SECRET
```

---

# Database Standards

Use Mongoose.

All schemas must include:

```js
timestamps: true
```

Example:

```js
{
  timestamps: true
}
```

Use indexes where appropriate.

---

# Validation Standards

Use express-validator.

Validate:

- request body
- params
- query strings

Return proper validation errors.

---

# Error Handling

Use centralized error handling middleware.

Never use repetitive try-catch blocks unnecessarily.

All application errors should be passed to:

```js
next(error);
```

Global error handler should manage responses.

---

# Logging

Use morgan for request logging.

Generate logs for:

- API requests
- errors
- authentication failures

---

# Swagger Rules

Document every endpoint.

Include:

- summary
- request body
- responses
- authentication requirements

Generate Swagger annotations whenever APIs are created.

---

# MongoDB Rules

Use Mongoose methods:

```js
find
findById
findOne
create
findByIdAndUpdate
findByIdAndDelete
```

Always handle missing records properly.

---

# Code Generation Preferences

Whenever generating code:

- Follow production-ready standards
- Include validation
- Include proper status codes
- Handle edge cases
- Use async/await
- Use proper folder structure
- Generate reusable code

Avoid:

- Monolithic files
- Business logic inside routes
- Hardcoded values
- Unhandled promise rejections
- Duplicate code

---

# Status Codes

Use:

200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
500 Internal Server Error

---

# Production Readiness Checklist

Every generated module should consider:

- MVC architecture
- JWT authentication
- Validation
- Error handling
- Logging
- Security
- Swagger docs
- Environment variables
- Clean code practices