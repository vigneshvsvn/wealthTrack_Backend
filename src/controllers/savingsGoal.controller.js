const asyncHandler = require("../utils/asyncHandler");

const savingsGoalService = require("../services/savingsGoal.service");

const createGoal = asyncHandler(async (req, res) => {
  const result = await savingsGoalService.createGoal(req.body, req.user.id);

  res.status(201).json(result);
});

const getGoals = asyncHandler(async (req, res) => {
  const result = await savingsGoalService.getGoals(req.user.id);

  res.status(200).json(result);
});

const getGoalById = asyncHandler(async (req, res) => {
  const result = await savingsGoalService.getGoalById(
    req.params.id,
    req.user.id,
  );

  res.status(200).json(result);
});

const updateGoal = asyncHandler(async (req, res) => {
  const result = await savingsGoalService.updateGoal(
    req.params.id,
    req.user.id,
    req.body,
  );

  res.status(200).json(result);
});

const deleteGoal = asyncHandler(async (req, res) => {
  const result = await savingsGoalService.deleteGoal(
    req.params.id,
    req.user.id,
  );

  res.status(200).json(result);
});

module.exports = {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  deleteGoal,
};
