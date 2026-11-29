const Transaction = require("../models/Transaction.model");

const SavingsGoal = require("../models/SavingsGoal.model");

const getDashboardSummary = async (userId) => {
  const transactionSummary = await Transaction.aggregate([
    {
      $match: {
        userId: require("mongoose").Types.ObjectId.createFromHexString(userId),
      },
    },
    {
      $group: {
        _id: "$type",
        total: {
          $sum: "$amount",
        },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpense = 0;
  let totalSavings = 0;

  transactionSummary.forEach((item) => {
    if (item._id === "INCOME") {
      totalIncome = item.total;
    }

    if (item._id === "EXPENSE") {
      totalExpense = item.total;
    }

    if (item._id === "SAVINGS") {
      totalSavings = item.total;
    }
  });

  const totalGoals = await SavingsGoal.countDocuments({
    userId,
  });

  const completedGoals = await SavingsGoal.countDocuments({
    userId,
    status: "COMPLETED",
  });

  return {
    success: true,

    data: {
      totalIncome,

      totalExpense,

      totalSavings,

      netBalance: totalIncome - totalExpense - totalSavings,

      totalGoals,

      completedGoals,
    },
  };
};

const mongoose = require("mongoose");

const getMonthlyTrend = async (userId) => {
  const trends = await Transaction.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
        },
        income: {
          $sum: {
            $cond: [{ $eq: ["$type", "INCOME"] }, "$amount", 0],
          },
        },
        expense: {
          $sum: {
            $cond: [{ $eq: ["$type", "EXPENSE"] }, "$amount", 0],
          },
        },
      },
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1,
      },
    },
  ]);

  return {
    success: true,
    data: trends,
  };
};

const getTopSpendingCategories = async (userId) => {
  const result = await Transaction.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type: "EXPENSE",
      },
    },
    {
      $group: {
        _id: "$categoryId",

        totalSpent: {
          $sum: "$amount",
        },
      },
    },
    {
      $sort: {
        totalSpent: -1,
      },
    },
    {
      $limit: 5,
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
  ]);

  return {
    success: true,
    data: result,
  };
};

const getRecentTransactions = async (userId) => {
  const transactions = await Transaction.find({
    userId,
  })
    .populate("categoryId", "name icon")
    .sort({
      createdAt: -1,
    })
    .limit(5);

  return {
    success: true,
    data: transactions,
  };
};

module.exports = {
  getDashboardSummary,
  getMonthlyTrend,
  getTopSpendingCategories,
  getRecentTransactions,
};
