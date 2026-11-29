const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validation.middleware");

const {
  createGoalValidation,
  goalIdValidation,
  updateGoalValidation,
} = require("../validators/savingsGoal.validator");

const savingsGoalController = require("../controllers/savingsGoal.controller");

/**
 * @swagger
 * /savings-goals:
 *   get:
 *     tags:
 *       - Savings Goals
 *     summary: List savings goals
 *     description: Returns the authenticated user's savings goals.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Savings goal list.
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
 *                     $ref: '#/components/schemas/SavingsGoal'
 *       401:
 *         description: Missing or invalid bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/", authMiddleware, savingsGoalController.getGoals);

/**
 * @swagger
 * /savings-goals/{id}:
 *   get:
 *     tags:
 *       - Savings Goals
 *     summary: Get a savings goal
 *     description: Returns a savings goal belonging to the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Savings goal MongoDB ObjectId.
 *     responses:
 *       200:
 *         description: Savings goal details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/SavingsGoal'
 *       400:
 *         description: Invalid goal ID.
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
 *         description: Goal was not found for the authenticated user.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  "/:id",
  authMiddleware,
  goalIdValidation,
  validate,
  savingsGoalController.getGoalById,
);

/**
 * @swagger
 * /savings-goals:
 *   post:
 *     tags:
 *       - Savings Goals
 *     summary: Create a savings goal
 *     description: Creates a goal for the authenticated user. The initial amount is zero and the status is ACTIVE.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [goalName, targetAmount, targetDate]
 *             properties:
 *               goalName:
 *                 type: string
 *                 example: Emergency fund
 *               targetAmount:
 *                 type: number
 *                 minimum: 1
 *                 example: 5000
 *               targetDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2027-12-31T00:00:00.000Z"
 *     responses:
 *       201:
 *         description: Savings goal created successfully.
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
 *                   example: Goal created successfully
 *                 data:
 *                   $ref: '#/components/schemas/SavingsGoal'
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
 */
router.post(
  "/",
  authMiddleware,
  createGoalValidation,
  validate,
  savingsGoalController.createGoal,
);

/**
 * @swagger
 * /savings-goals/{id}:
 *   put:
 *     tags:
 *       - Savings Goals
 *     summary: Update a savings goal
 *     description: Updates the name, target amount, and/or target date of a goal owned by the authenticated user. Goal status is recalculated from the current and target amounts.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Savings goal MongoDB ObjectId.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               goalName:
 *                 type: string
 *                 example: Emergency fund
 *               targetAmount:
 *                 type: number
 *                 minimum: 1
 *                 example: 6000
 *               targetDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2027-12-31T00:00:00.000Z"
 *     responses:
 *       200:
 *         description: Savings goal updated successfully.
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
 *                   example: Goal updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/SavingsGoal'
 *       400:
 *         description: Invalid goal ID or request validation failed.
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
 *         description: Goal was not found for the authenticated user.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put(
  "/:id",
  authMiddleware,
  goalIdValidation,
  updateGoalValidation,
  validate,
  savingsGoalController.updateGoal,
);

/**
 * @swagger
 * /savings-goals/{id}:
 *   delete:
 *     tags:
 *       - Savings Goals
 *     summary: Delete a savings goal
 *     description: Deletes a savings goal owned by the authenticated user.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Savings goal MongoDB ObjectId.
 *     responses:
 *       200:
 *         description: Savings goal deleted successfully.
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
 *                   example: Goal deleted successfully
 *       400:
 *         description: Invalid goal ID.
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
 *         description: Goal was not found for the authenticated user.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete(
  "/:id",
  authMiddleware,
  goalIdValidation,
  validate,
  savingsGoalController.deleteGoal,
);

module.exports = router;
