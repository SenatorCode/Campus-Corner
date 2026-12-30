
const { body } = require("express-validator");

const productValidationRules = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Product name is required.")
        .bail()
        .isLength({ min: 2, max: 150 })
        .withMessage("Product name must be between 2 and 150 characters."),

    body("description")
        .trim()
        .optional()
        .isLength({ max: 500 })
        .withMessage("Description must not exceed 500 characters."),

    body("price")
        .notEmpty()
        .withMessage("Price is required.")
        .bail()
        .isFloat({ gt: 0 })
        .withMessage("Price must be a positive number.")
        .toFloat(),

    body("categoryId")
        .notEmpty()
        .withMessage("Category is required.")
        .bail()
        .isInt({ gt: 0 })
        .withMessage("Category ID must be a positive integer.")
        .toInt(),

    body("quantity")
        .notEmpty()
        .withMessage("Quantity is required.")
        .bail()
        .isInt({ min: 0 })
        .withMessage("Quantity must be a non-negative integer.")
        .toInt(),

    body("expiryDate")
        .optional({ checkFalsy: true })
        .isISO8601()
        .withMessage("Expiry date must be a valid date."),

    body("reorderLevel")
        .notEmpty()
        .withMessage("Reorder level is required.")
        .bail()
        .isInt({ min: 0 })
        .withMessage("Reorder level must be a non-negative integer.")
        .toInt(),
];

module.exports = productValidationRules;
