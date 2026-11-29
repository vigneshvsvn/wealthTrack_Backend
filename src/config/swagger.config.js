const swaggerJsDoc = require("swagger-jsdoc");

const serverOrigin = (
  process.env.API_BASE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");
const apiServerUrl = serverOrigin.endsWith("/api/v1")
  ? serverOrigin
  : `${serverOrigin}/api/v1`;

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "WealthTrack API",

      version: "1.0.0",

      description: "Personal Finance Management API",
    },

    servers: [
      {
        url: apiServerUrl,
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Resource not found" },
          },
          required: ["success", "message"],
        },
        ValidationErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation Failed" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  msg: { type: "string" },
                  path: { type: "string" },
                  location: { type: "string" },
                },
              },
            },
          },
          required: ["success", "message", "errors"],
        },
        User: {
          type: "object",
          properties: {
            _id: { type: "string", example: "665f1a2b3c4d5e6f7890abcd" },
            userCode: { type: "string", example: "USR-123456" },
            firstName: { type: "string", example: "Alex" },
            lastName: { type: "string", example: "Morgan" },
            email: { type: "string", format: "email", example: "alex@example.com" },
            role: { type: "string", enum: ["ADMIN", "USER"] },
            status: { type: "string", enum: ["ACTIVE", "INACTIVE"] },
            currency: { type: "string", example: "INR" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Category: {
          type: "object",
          properties: {
            _id: { type: "string", example: "665f1a2b3c4d5e6f7890abcd" },
            name: { type: "string", example: "Groceries" },
            type: { type: "string", enum: ["INCOME", "EXPENSE", "SAVINGS"] },
            icon: { type: "string", example: "shopping-cart" },
            isActive: { type: "boolean", example: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Transaction: {
          type: "object",
          properties: {
            _id: { type: "string", example: "665f1a2b3c4d5e6f7890abcd" },
            userId: { type: "string", example: "665f1a2b3c4d5e6f7890abce" },
            categoryId: {
              oneOf: [
                { type: "string" },
                {
                  type: "object",
                  properties: {
                    _id: { type: "string" },
                    name: { type: "string" },
                    type: { type: "string", enum: ["INCOME", "EXPENSE", "SAVINGS"] },
                    icon: { type: "string" },
                  },
                },
              ],
            },
            type: { type: "string", enum: ["INCOME", "EXPENSE", "SAVINGS"] },
            amount: { type: "number", example: 125.5 },
            date: { type: "string", format: "date-time" },
            note: { type: "string", example: "Weekly groceries" },
            savingsGoalId: {
              type: "string",
              nullable: true,
              example: "665f1a2b3c4d5e6f7890abcf",
              description: "Savings goal linked to a SAVINGS transaction",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Budget: {
          type: "object",
          properties: {
            _id: { type: "string" },
            userId: { type: "string" },
            categoryId: {
              oneOf: [
                { type: "string" },
                {
                  type: "object",
                  properties: {
                    _id: { type: "string" },
                    name: { type: "string" },
                  },
                },
              ],
            },
            amount: { type: "number", example: 500 },
            month: { type: "integer", minimum: 1, maximum: 12, example: 11 },
            year: { type: "integer", example: 2026 },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        SavingsGoal: {
          type: "object",
          properties: {
            _id: { type: "string" },
            userId: { type: "string" },
            goalName: { type: "string", example: "Emergency fund" },
            targetAmount: { type: "number", example: 5000 },
            currentAmount: { type: "number", example: 0 },
            targetDate: { type: "string", format: "date-time" },
            status: { type: "string", enum: ["ACTIVE", "COMPLETED"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
      },
    },

    security: [
      {
        bearerAuth: [],
      },
    ],
  },

  apis: ["./src/routes/*.js", "./src/app.js"],
};

const swaggerSpec = swaggerJsDoc(options);

if (swaggerSpec.paths["/health"]?.get) {
  swaggerSpec.paths["/health"].get.servers = [{ url: serverOrigin }];
}

module.exports = swaggerSpec;
