const SavingsGoal = require("../models/SavingsGoal.model");
const AppError = require("../utils/AppError");

const createGoal = async (goalData, userId) => {
  const goal = await SavingsGoal.create({
    ...goalData,
    userId,
  });

  return {
    success: true,
    message: "Goal created successfully",
    data: goal,
  };
};

const getGoals = async (userId) => {
  const goals = await SavingsGoal.find({
    userId,
  });

  return {
    success: true,
    data: goals,
  };
};

const getGoalById = async (goalId, userId) => {
  const goal = await SavingsGoal.findOne({
    _id: goalId,
    userId,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404);
  }

  return {
    success: true,
    data: goal,
  };
};

const updateGoal = async (goalId, userId, goalData) => {
  const goal = await SavingsGoal.findOne({
    _id: goalId,
    userId,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404);
  }

  const { goalName, targetAmount, targetDate } = goalData;

  if (goalName !== undefined) {
    goal.goalName = goalName;
  }

  if (targetAmount !== undefined) {
    goal.targetAmount = targetAmount;
  }

  if (targetDate !== undefined) {
    goal.targetDate = targetDate;
  }

  if (goal.currentAmount >= goal.targetAmount) {
    goal.status = "COMPLETED";
  } else {
    goal.status = "ACTIVE";
  }

  await goal.save();

  return {
    success: true,
    message: "Goal updated successfully",
    data: goal,
  };
};

const deleteGoal = async (goalId, userId) => {
  const goal = await SavingsGoal.findOneAndDelete({
    _id: goalId,
    userId,
  });

  if (!goal) {
    throw new AppError("Goal not found", 404);
  }

  return {
    success: true,
    message: "Goal deleted successfully",
  };
};

module.exports = {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  deleteGoal,
};
