
const { body } = require("express-validator");

const categoryValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required.")
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage("Category name must be between 2 and 100 characters."),

  body("description")
    .trim()
    .optional()
    .isLength({ max: 500 })
    .withMessage("Description must not exceed 500 characters."),

  body("requires_expiry")
  .optional()
  .isBoolean()
  .withMessage("Invalid expiry requirement value.")
  .bail()
  .toBoolean()
];

module.exports = categoryValidationRules;
