const { body, param } = require("express-validator");

const createCategoryValidation = [
  body("name").trim().notEmpty().withMessage("Category name is required"),

  body("type")
    .isIn(["INCOME", "EXPENSE", "SAVINGS"])
    .withMessage("Invalid category type"),

  body("icon").notEmpty().withMessage("Icon is required"),
];

const categoryIdValidation = [
  param("id").isMongoId().withMessage("Valid category ID is required"),
];

const updateCategoryValidation = [
  body().custom((value) => {
    const updatableFields = ["name", "type", "icon", "isActive"];

    if (
      !value ||
      !updatableFields.some((field) =>
        Object.prototype.hasOwnProperty.call(value, field),
      )
    ) {
      throw new Error("At least one category field must be provided");
    }

    return true;
  }),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty"),

  body("type")
    .optional()
    .isIn(["INCOME", "EXPENSE", "SAVINGS"])
    .withMessage("Invalid category type"),

  body("icon").optional().trim().notEmpty().withMessage("Icon cannot be empty"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean")
    .toBoolean(),
];

module.exports = {
  createCategoryValidation,
  categoryIdValidation,
  updateCategoryValidation,
};
