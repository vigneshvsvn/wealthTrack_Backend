const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");

const swaggerUi = require("swagger-ui-express");

const env = require("./config/env.config");
const swaggerSpec = require("./config/swagger.config");
const errorHandler = require("./middlewares/error.middleware");

const app = express();
const corsOrigins = env.CORS_ORIGINS
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/* Middleware*/

app.use(express.json());
app.use(cors({ origin: corsOrigins?.length ? corsOrigins : true }));
app.use(helmet());
app.use(compression());
app.use(morgan("combined"));

// Health check endpoint
/**
 * @swagger
 * /health:
 *   get:
 *     servers:
 *       - url: http://localhost:5000
 *     tags:
 *       - Health
 *     summary: Check API health
 *     description: Confirms that the API process is responding.
 *     security: []
 *     responses:
 *       200:
 *         description: API is running.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: WealthTrack API Running
 */
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WealthTrack API Running",
  });
});

// Swagger API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// User Registration and Authentication routes
const authRoutes = require("./routes/auth.routes");
app.use("/api/v1/auth", authRoutes);

// User management routes
const userRoutes = require("./routes/user.routes");
app.use("/api/v1/users", userRoutes);

// Category routes
const categoryRoutes = require("./routes/category.routes");
app.use("/api/v1/categories", categoryRoutes);

// Transaction routes
const transactionRoutes = require("./routes/transaction.routes");
app.use("/api/v1/transactions", transactionRoutes);

// Budget routes
const budgetRoutes = require("./routes/budget.routes");
app.use("/api/v1/budgets", budgetRoutes);

// Savings Goal routes
const savingsGoalRoutes = require("./routes/savingsGoal.routes");
app.use("/api/v1/savings-goals", savingsGoalRoutes);

// Dashboard routes
const dashboardRoutes = require("./routes/dashboard.routes");
app.use("/api/v1/dashboard", dashboardRoutes);

app.use(errorHandler);

module.exports = app;
