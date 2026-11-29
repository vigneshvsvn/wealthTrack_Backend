const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validation.middleware");

const budgetController = require("../controllers/budget.controller");

const {
  createBudgetValidation,
  budgetIdValidation,
  updateBudgetValidation,
} = require("../validators/budget.validator");

/**
 * @swagger
 * /budgets:
 *   get:
 *     tags:
 *       - Budgets
 *     summary: List budgets
 *     description: Returns all budgets belonging to the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Budget list.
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
 *                     $ref: '#/components/schemas/Budget'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/", authMiddleware, budgetController.getBudgets);

/**
 * @swagger
 * /budgets:
 *   post:
 *     tags:
 *       - Budgets
 *     summary: Create a budget
 *     description: Creates a monthly budget for one category belonging to the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [categoryId, amount, month, year]
 *             properties:
 *               categoryId:
 *                 type: string
 *                 description: MongoDB ObjectId of the category.
 *                 example: 665f1a2b3c4d5e6f7890abcd
 *               amount:
 *                 type: number
 *                 minimum: 1
 *                 example: 500
 *               month:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 12
 *                 example: 11
 *               year:
 *                 type: integer
 *                 example: 2026
 *     responses:
 *       201:
 *         description: Budget created successfully.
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
 *                   example: Budget created successfully
 *                 data:
 *                   $ref: '#/components/schemas/Budget'
 *       400:
 *         description: Request validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: A budget already exists for this category and month.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  "/",
  authMiddleware,
  createBudgetValidation,
  validate,
  budgetController.createBudget,
);

/**
 * @swagger
 * /budgets/utilization:
 *   get:
 *     tags:
 *       - Budgets
 *     summary: Get budget utilization
 *     description: Returns each of the authenticated user's budgets with spending, remaining amount, and utilization percentage.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Budget utilization results.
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
 *                       category:
 *                         type: string
 *                         example: Groceries
 *                       budget:
 *                         type: number
 *                         example: 500
 *                       spent:
 *                         type: number
 *                         example: 125.5
 *                       remaining:
 *                         type: number
 *                         example: 374.5
 *                       utilization:
 *                         type: string
 *                         example: "25.10"
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/utilization",
  authMiddleware,
  budgetController.getBudgetUtilization,
);

/**
 * @swagger
 * /budgets/{id}:
 *   get:
 *     tags:
 *       - Budgets
 *     summary: Get a budget
 *     description: Returns a budget belonging to the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Budget MongoDB ObjectId.
 *     responses:
 *       200:
 *         description: Budget details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Budget'
 *       400:
 *         description: Invalid budget ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Budget was not found for the authenticated user.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id",
  authMiddleware,
  budgetIdValidation,
  validate,
  budgetController.getBudgetById,
);

/**
 * @swagger
 * /budgets/{id}:
 *   put:
 *     tags:
 *       - Budgets
 *     summary: Update a budget
 *     description: Updates the category, amount, month, and/or year of a budget owned by the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Budget MongoDB ObjectId.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               categoryId:
 *                 type: string
 *                 description: Category MongoDB ObjectId.
 *               amount:
 *                 type: number
 *                 minimum: 1
 *               month:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 12
 *               year:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Budget updated successfully.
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
 *                   example: Budget updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/Budget'
 *       400:
 *         description: Invalid budget ID or request validation failed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Budget or category was not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: A budget already exists for this category and month.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put(
  "/:id",
  authMiddleware,
  budgetIdValidation,
  updateBudgetValidation,
  validate,
  budgetController.updateBudget,
);

/**
 * @swagger
 * /budgets/{id}:
 *   delete:
 *     tags:
 *       - Budgets
 *     summary: Delete a budget
 *     description: Deletes a budget belonging to the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Budget MongoDB ObjectId.
 *     responses:
 *       200:
 *         description: Budget deleted successfully.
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
 *                   example: Budget deleted successfully
 *       400:
 *         description: Invalid budget ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Budget was not found for the authenticated user.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete(
  "/:id",
  authMiddleware,
  budgetIdValidation,
  validate,
  budgetController.deleteBudget,
);

module.exports = router;
