const { body, param } = require("express-validator");

const userIdValidation = [
  param("id").isMongoId().withMessage("Valid user ID is required"),
];

const updateUserValidation = [
  ...userIdValidation,
  body("firstName")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("First name must be at least 2 characters"),
  body("lastName")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Last name must be at least 2 characters"),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Valid email is required"),
  body("password")
    .optional()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain one number"),
  body("currency")
    .optional()
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage("Currency must be a 3-character code"),
  body("role")
    .optional()
    .isIn(["ADMIN", "USER"])
    .withMessage("Role must be ADMIN or USER"),
  body("status")
    .optional()
    .isIn(["ACTIVE", "INACTIVE"])
    .withMessage("Status must be ACTIVE or INACTIVE"),
  body().custom((_, { req }) => {
    const editableFields = [
      "firstName",
      "lastName",
      "email",
      "password",
      "currency",
      "role",
      "status",
    ];
    const requestBody = req.body || {};
    const unsupportedFields = Object.keys(requestBody).filter(
      (field) => !editableFields.includes(field),
    );

    if (unsupportedFields.length > 0) {
      throw new Error(`Unsupported user field: ${unsupportedFields[0]}`);
    }

    if (!editableFields.some((field) => requestBody[field] !== undefined)) {
      throw new Error("At least one editable field is required");
    }

    return true;
  }),
];

module.exports = {
  userIdValidation,
  updateUserValidation,
};
