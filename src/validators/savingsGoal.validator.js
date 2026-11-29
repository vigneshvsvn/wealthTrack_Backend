const { body, param } = require("express-validator");

const createGoalValidation = [
  body("goalName").trim().notEmpty().withMessage("Goal name is required"),

  body("targetAmount")
    .isFloat({ min: 1 })
    .withMessage("Target amount should be greater than 0"),

  body("targetDate").notEmpty().withMessage("Target date is required"),
];

const goalIdValidation = [
  param("id").isMongoId().withMessage("Valid goal ID is required"),
];

const updateGoalValidation = [
  body().custom((value) => {
    const updatableFields = ["goalName", "targetAmount", "targetDate"];

    if (
      !value ||
      !updatableFields.some((field) =>
        Object.prototype.hasOwnProperty.call(value, field),
      )
    ) {
      throw new Error("At least one goal field must be provided");
    }

    return true;
  }),

  body("goalName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Goal name cannot be empty"),

  body("targetAmount")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Target amount should be greater than 0"),

  body("targetDate")
    .optional()
    .isISO8601()
    .withMessage("Target date must be a valid date"),
];

module.exports = {
  createGoalValidation,
  goalIdValidation,
  updateGoalValidation,
};
