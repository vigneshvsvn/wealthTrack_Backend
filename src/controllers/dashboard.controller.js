const asyncHandler = require("../utils/asyncHandler");

const dashboardService = require("../services/dashboard.service");

const getDashboardSummary = asyncHandler(async (req, res) => {
  const result = await dashboardService.getDashboardSummary(req.user.id);

  res.status(200).json(result);
});

const getMonthlyTrend = asyncHandler(async (req, res) => {
  const result = await dashboardService.getMonthlyTrend(req.user.id);

  res.status(200).json(result);
});

const getTopSpendingCategories = asyncHandler(async (req, res) => {
  const result = await dashboardService.getTopSpendingCategories(req.user.id);

  res.status(200).json(result);
});

const getRecentTransactions = asyncHandler(async (req, res) => {
  const result = await dashboardService.getRecentTransactions(req.user.id);

  res.status(200).json(result);
});

module.exports = {
  getDashboardSummary,
  getMonthlyTrend,
  getTopSpendingCategories,
  getRecentTransactions,
};
