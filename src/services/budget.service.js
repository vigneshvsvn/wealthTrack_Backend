const Budget = require("../models/Budget.model");
const Category = require("../models/Category.model");
const AppError = require("../utils/AppError");

const Transaction = require("../models/Transaction.model");
const mongoose = require("mongoose");

const createBudget = async (budgetData, userId) => {
  const category = await Category.findById(budgetData.categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  const existingBudget = await Budget.findOne({
    userId,
    categoryId: budgetData.categoryId,
    month: budgetData.month,
    year: budgetData.year,
  });

  if (existingBudget) {
    throw new AppError("Budget already exists", 409);
  }

  const budget = await Budget.create({
    ...budgetData,
    userId,
  });

  return {
    success: true,
    message: "Budget created successfully",
    data: budget,
  };
};

const getBudgetUtilization = async (userId) => {
  const budgets = await Budget.find({
    userId,
  }).populate("categoryId", "name");

  const result = [];

  for (const budget of budgets) {
    const spending = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),

          categoryId: budget.categoryId._id,

          type: "EXPENSE",
        },
      },
      {
        $group: {
          _id: null,
          totalSpent: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const spent = spending[0]?.totalSpent || 0;

    const remaining = budget.amount - spent;

    const utilization =
      budget.amount > 0 ? ((spent / budget.amount) * 100).toFixed(2) : 0;

    result.push({
      category: budget.categoryId.name,

      budget: budget.amount,

      spent,

      remaining,

      utilization,
    });
  }

  return {
    success: true,
    data: result,
  };
};

const getBudgets = async (userId) => {
  const budgets = await Budget.find({ userId }).populate("categoryId", "name");

  return {
    success: true,
    data: budgets,
  };
};

const getBudgetById = async (budgetId, userId) => {
  const budget = await Budget.findOne({
    _id: budgetId,
    userId,
  }).populate("categoryId", "name");

  if (!budget) {
    throw new AppError("Budget not found", 404);
  }

  return {
    success: true,
    data: budget,
  };
};

const updateBudget = async (budgetId, userId, budgetData) => {
  const budget = await Budget.findOne({
    _id: budgetId,
    userId,
  });

  if (!budget) {
    throw new AppError("Budget not found", 404);
  }

  const updatedValues = {
    categoryId: budgetData.categoryId ?? budget.categoryId,
    month: budgetData.month ?? budget.month,
    year: budgetData.year ?? budget.year,
  };

  if (budgetData.categoryId !== undefined) {
    const category = await Category.findById(budgetData.categoryId);

    if (!category) {
      throw new AppError("Category not found", 404);
    }
  }

  const duplicateBudget = await Budget.findOne({
    userId,
    ...updatedValues,
    _id: { $ne: budget._id },
  });

  if (duplicateBudget) {
    throw new AppError("Budget already exists", 409);
  }

  if (budgetData.categoryId !== undefined) {
    budget.categoryId = budgetData.categoryId;
  }

  if (budgetData.amount !== undefined) {
    budget.amount = budgetData.amount;
  }

  if (budgetData.month !== undefined) {
    budget.month = budgetData.month;
  }

  if (budgetData.year !== undefined) {
    budget.year = budgetData.year;
  }

  try {
    await budget.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("Budget already exists", 409);
    }

    throw error;
  }

  return {
    success: true,
    message: "Budget updated successfully",
    data: budget,
  };
};

const deleteBudget = async (budgetId, userId) => {
  const budget = await Budget.findOneAndDelete({
    _id: budgetId,
    userId,
  });

  if (!budget) {
    throw new AppError("Budget not found", 404);
  }

  return {
    success: true,
    message: "Budget deleted successfully",
  };
};

module.exports = {
  createBudget,
  getBudgetUtilization,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
};
