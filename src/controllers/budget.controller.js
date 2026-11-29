const asyncHandler = require("../utils/asyncHandler");

const budgetService = require("../services/budget.service");

const createBudget = asyncHandler(async (req, res) => {
  const result = await budgetService.createBudget(req.body, req.user.id);

  res.status(201).json(result);
});

const getBudgetUtilization = asyncHandler(async (req, res) => {
  const result = await budgetService.getBudgetUtilization(req.user.id);

  res.status(200).json(result);
});

const getBudgets = asyncHandler(async (req, res) => {
  const result = await budgetService.getBudgets(req.user.id);

  res.status(200).json(result);
});

const getBudgetById = asyncHandler(async (req, res) => {
  const result = await budgetService.getBudgetById(req.params.id, req.user.id);

  res.status(200).json(result);
});

const updateBudget = asyncHandler(async (req, res) => {
  const result = await budgetService.updateBudget(
    req.params.id,
    req.user.id,
    req.body,
  );

  res.status(200).json(result);
});

const deleteBudget = asyncHandler(async (req, res) => {
  const result = await budgetService.deleteBudget(req.params.id, req.user.id);

  res.status(200).json(result);
});

module.exports = {
  createBudget,
  getBudgetUtilization,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
};