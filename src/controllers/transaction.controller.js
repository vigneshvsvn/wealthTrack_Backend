const asyncHandler = require("../utils/asyncHandler");

const transactionService = require("../services/transaction.service");

//create a transaction
const createTransaction = asyncHandler(async (req, res) => {
  const result = await transactionService.createTransaction(
    req.body,
    req.user.id,
  );

  res.status(201).json(result);
});

//get all transactions for a user
const getTransactions = asyncHandler(async (req, res) => {
  const result = await transactionService.getTransactions(
    req.user.id,
    req.query,
  );

  res.status(200).json(result);
});

// get a transaction by ID and user ID
const getTransactionById = asyncHandler(async (req, res) => {
  const result = await transactionService.getTransactionById(
    req.params.id,
    req.user.id,
  );

  res.status(200).json(result);
});

// update a transaction by ID and user ID

const updateTransaction = asyncHandler(async (req, res) => {
  const result = await transactionService.updateTransaction(
    req.params.id,
    req.user.id,
    req.body,
  );

  res.status(200).json(result);
});

// delete a transaction by ID and user ID
const deleteTransaction = asyncHandler(async (req, res) => {
  const result = await transactionService.deleteTransaction(
    req.params.id,
    req.user.id,
  );

  res.status(200).json(result);
});

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
