const { body } = require("express-validator");

const createTransactionValidation = [
  body("categoryId").notEmpty().withMessage("Category is required"),

  body("type")
    .isIn(["INCOME", "EXPENSE", "SAVINGS"])
    .withMessage("Invalid type"),

  body("amount")
    .isFloat({ min: 1 })
    .withMessage("Amount should be greater than 0"),

  body("date").notEmpty().withMessage("Date is required"),

  body("savingsGoalId")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid savings goal"),
];

module.exports = {
  createTransactionValidation,
};
