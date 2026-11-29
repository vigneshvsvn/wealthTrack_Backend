const { body, param } = require("express-validator");

const createBudgetValidation = [
  body("categoryId")
    .isMongoId()
    .withMessage("Valid category ID is required"),

  body("amount")
    .isFloat({ min: 1 })
    .withMessage("Amount must be greater than 0"),

  body("month")
    .isInt({ min: 1, max: 12 })
    .withMessage("Month should be between 1 and 12"),

  body("year").isInt().withMessage("Valid year required"),
];

const budgetIdValidation = [
  param("id").isMongoId().withMessage("Valid budget ID is required"),
];

const updateBudgetValidation = [
  body().custom((value) => {
    const updatableFields = ["categoryId", "amount", "month", "year"];

    if (
      !value ||
      !updatableFields.some((field) =>
        Object.prototype.hasOwnProperty.call(value, field),
      )
    ) {
      throw new Error("At least one budget field must be provided");
    }

    return true;
  }),

  body("categoryId")
    .optional()
    .isMongoId()
    .withMessage("Valid category ID is required"),

  body("amount")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Amount must be greater than 0"),

  body("month")
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage("Month should be between 1 and 12"),

  body("year").optional().isInt().withMessage("Valid year required"),
];

module.exports = {
  createBudgetValidation,
  budgetIdValidation,
  updateBudgetValidation,
};
