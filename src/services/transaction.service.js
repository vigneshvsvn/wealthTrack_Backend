const Transaction = require("../models/Transaction.model");

const Category = require("../models/Category.model");
const SavingsGoal = require("../models/SavingsGoal.model");

const AppError = require("../utils/AppError");

const syncSavingsGoal = async (goalId, userId) => {
  if (!goalId) return;

  const goal = await SavingsGoal.findOne({
    _id: goalId,
    userId,
  });

  if (!goal) {
    throw new AppError("Savings goal not found", 404);
  }

  const result = await Transaction.aggregate([
    {
      $match: {
        userId: goal.userId,
        type: "SAVINGS",
        savingsGoalId: goal._id,
      },
    },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  goal.currentAmount = result[0]?.total || 0;
  goal.status =
    goal.currentAmount >= goal.targetAmount ? "COMPLETED" : "ACTIVE";
  await goal.save();
};

//create a transaction
const createTransaction = async (transactionData, userId) => {
  const category = await Category.findById(transactionData.categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (
    transactionData.type === "SAVINGS" &&
    transactionData.savingsGoalId
  ) {
    const goal = await SavingsGoal.findOne({
      _id: transactionData.savingsGoalId,
      userId,
    });

    if (!goal) {
      throw new AppError("Savings goal not found", 404);
    }
  }

  const transaction = await Transaction.create({
    userId,

    categoryId: transactionData.categoryId,

    type: transactionData.type,

    amount: transactionData.amount,

    date: transactionData.date,

    note: transactionData.note,
    savingsGoalId:
      transactionData.type === "SAVINGS"
        ? transactionData.savingsGoalId || null
        : null,
  });

  await syncSavingsGoal(transaction.savingsGoalId, userId);

  return {
    success: true,

    message: "Transaction created successfully",

    data: transaction,
  };
};

//get all transactions for a user
const getTransactions = async (userId, queryParams) => {
  const {
    page = 1,
    limit = 10,
    type,
    categoryId,
    from,
    to,
    sortBy = "date",
    sortOrder = "desc",
  } = queryParams;

  const filter = {
    userId,
  };

  if (type) {
    filter.type = type;
  }

  if (categoryId) {
    filter.categoryId = categoryId;
  }

  if (from || to) {
    filter.date = {};

    if (from) {
      filter.date.$gte = new Date(from);
    }

    if (to) {
      filter.date.$lte = new Date(to);
    }
  }

  const skip = (Number(page) - 1) * Number(limit);

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const transactions = await Transaction.find(filter)
    .populate("categoryId", "name type icon")
    .sort(sort)
    .skip(skip)
    .limit(Number(limit));

  const total = await Transaction.countDocuments(filter);

  return {
    success: true,

    pagination: {
      totalRecords: total,
      currentPage: Number(page),
      pageSize: Number(limit),
      totalPages: Math.ceil(total / limit),
    },

    data: transactions,
  };
};

// get a transaction by ID and user ID
const getTransactionById = async (transactionId, userId) => {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    userId,
  }).populate("categoryId", "name type icon");

  if (!transaction) {
    throw new AppError("Transaction not found", 404);
  }

  return {
    success: true,
    data: transaction,
  };
};

//update a transaction by ID and user ID
const updateTransaction = async (transactionId, userId, transactionData) => {
  const existing = await Transaction.findOne({
    _id: transactionId,
    userId,
  });

  if (!existing) {
    throw new AppError("Transaction not found", 404);
  }

  const oldGoalId = existing.savingsGoalId;
  const updatedType = transactionData.type || existing.type;
  const newGoalId =
    updatedType === "SAVINGS"
      ? Object.prototype.hasOwnProperty.call(
          transactionData,
          "savingsGoalId",
        )
        ? transactionData.savingsGoalId || null
        : existing.savingsGoalId || null
      : null;

  if (updatedType === "SAVINGS" && newGoalId) {
    const goal = await SavingsGoal.findOne({
      _id: newGoalId,
      userId,
    });

    if (!goal) {
      throw new AppError("Savings goal not found", 404);
    }
  }

  existing.set({
    ...transactionData,
    savingsGoalId: newGoalId,
  });

  await existing.save();

  await syncSavingsGoal(oldGoalId, userId);
  if (String(oldGoalId || "") !== String(newGoalId || "")) {
    await syncSavingsGoal(newGoalId, userId);
  }

  const transaction = await Transaction.findById(existing._id).populate(
    "categoryId",
    "name type icon",
  );

  return {
    success: true,
    message: "Transaction updated successfully",
    data: transaction,
  };
};

// delete a transaction by ID and user ID
const deleteTransaction = async (transactionId, userId) => {
  const existing = await Transaction.findOne({
    _id: transactionId,
    userId,
  });

  if (!existing) {
    throw new AppError("Transaction not found", 404);
  }

  const goalId = existing.savingsGoalId;

  const transaction = await Transaction.findOneAndDelete({
    _id: transactionId,
    userId,
  });

  if (!transaction) {
    throw new AppError("Transaction not found", 404);
  }

  await syncSavingsGoal(goalId, userId);

  return {
    success: true,
    message: "Transaction deleted successfully",
  };
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
