const fs = require("node:fs");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const connectDB = require("../config/db.config");
const User = require("../models/User.model");
const Category = require("../models/Category.model");
const Transaction = require("../models/Transaction.model");
const Budget = require("../models/Budget.model");
const SavingsGoal = require("../models/SavingsGoal.model");

const seedFile = path.join(__dirname, "sample-seed.json");

const seedDatabase = async () => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seeding is disabled when NODE_ENV=production.");
  }

  const seedData = JSON.parse(fs.readFileSync(seedFile, "utf8"));

  await connectDB();

  await mongoose.connection.dropDatabase();

  const usersByKey = new Map();
  for (const sampleUser of seedData.users) {
    const user = await User.create({
      userCode: sampleUser.userCode,
      firstName: sampleUser.firstName,
      lastName: sampleUser.lastName,
      email: sampleUser.email,
      password: await bcrypt.hash(sampleUser.password, 10),
      role: sampleUser.role,
      status: sampleUser.status,
      currency: sampleUser.currency,
    });
    usersByKey.set(sampleUser.key, user);
  }

  const categoriesByKey = new Map();
  for (const sampleCategory of seedData.categories) {
    const category = await Category.create({
      name: sampleCategory.name,
      type: sampleCategory.type,
      icon: sampleCategory.icon,
      isActive: sampleCategory.isActive,
    });
    categoriesByKey.set(sampleCategory.key, category);
  }

  for (const sampleTransaction of seedData.transactions) {
    await Transaction.create({
      userId: usersByKey.get(sampleTransaction.userKey)._id,
      categoryId: categoriesByKey.get(sampleTransaction.categoryKey)._id,
      type: sampleTransaction.type,
      amount: sampleTransaction.amount,
      date: sampleTransaction.date,
      note: sampleTransaction.note,
    });
  }

  for (const sampleBudget of seedData.budgets) {
    await Budget.create({
      userId: usersByKey.get(sampleBudget.userKey)._id,
      categoryId: categoriesByKey.get(sampleBudget.categoryKey)._id,
      amount: sampleBudget.amount,
      month: sampleBudget.month,
      year: sampleBudget.year,
    });
  }

  for (const sampleGoal of seedData.savingsGoals) {
    await SavingsGoal.create({
      userId: usersByKey.get(sampleGoal.userKey)._id,
      goalName: sampleGoal.goalName,
      targetAmount: sampleGoal.targetAmount,
      currentAmount: sampleGoal.currentAmount,
      targetDate: sampleGoal.targetDate,
      status: sampleGoal.status,
    });
  }

  console.log(
    `Seeded ${seedData.users.length} users, ${seedData.categories.length} categories, ` +
      `${seedData.transactions.length} transactions, ${seedData.budgets.length} budgets, ` +
      `and ${seedData.savingsGoals.length} savings goals.`,
  );
};

seedDatabase()
  .catch((error) => {
    console.error("Database seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
