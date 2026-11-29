const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const dashboardController = require("../controllers/dashboard.controller");

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     tags:
 *       - Dashboard
 *     summary: Get dashboard summary
 *     description: Aggregates income, expenses, savings, net balance, and savings-goal counts for the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard totals.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalIncome:
 *                       type: number
 *                       example: 5000
 *                     totalExpense:
 *                       type: number
 *                       example: 1800
 *                     totalSavings:
 *                       type: number
 *                       example: 400
 *                     netBalance:
 *                       type: number
 *                       example: 3200
 *                     totalGoals:
 *                       type: integer
 *                       example: 3
 *                     completedGoals:
 *                       type: integer
 *                       example: 1
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/summary", authMiddleware, dashboardController.getDashboardSummary);

/**
 * @swagger
 * /dashboard/monthly-trend:
 *   get:
 *     tags:
 *       - Dashboard
 *     summary: Get monthly income and expense trend
 *     description: Returns the authenticated user's income and expense totals grouped by transaction month.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly totals sorted chronologically.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: object
 *                         properties:
 *                           year:
 *                             type: integer
 *                             example: 2026
 *                           month:
 *                             type: integer
 *                             example: 11
 *                       income:
 *                         type: number
 *                         example: 5000
 *                       expense:
 *                         type: number
 *                         example: 1800
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/monthly-trend",
  authMiddleware,
  dashboardController.getMonthlyTrend,
);

/**
 * @swagger
 * /dashboard/top-spending-categories:
 *   get:
 *     tags:
 *       - Dashboard
 *     summary: Get top spending categories
 *     description: Returns up to five categories with the highest expense totals for the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Spending totals grouped by category in descending order.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Category ObjectId.
 *                       totalSpent:
 *                         type: number
 *                         example: 825
 *                       category:
 *                         type: array
 *                         items:
 *                           $ref: '#/components/schemas/Category'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/top-spending-categories",
  authMiddleware,
  dashboardController.getTopSpendingCategories,
);

/**
 * @swagger
 * /dashboard/recent-transactions:
 *   get:
 *     tags:
 *       - Dashboard
 *     summary: Get recent transactions
 *     description: Returns the five most recently created transactions for the authenticated user, including category name and icon.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recent transaction list.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Transaction'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/recent-transactions",
  authMiddleware,
  dashboardController.getRecentTransactions,
);

module.exports = router;
