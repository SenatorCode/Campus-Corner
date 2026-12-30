
const { Router } = require("express");
const productController = require("../controllers/productController");
const productValidationRules = require("../middlewares/productValidator");

const router = Router();

// Display all products
router.get("/", productController.getAllProducts);

// Display the create product form
router.get("/create", productController.getCreateProduct);

// Handle product creation
router.post(
    "/create",
    productValidationRules,
    productController.postCreateProduct
);

// Display the update product form
router.get("/:id/update", productController.getUpdateProduct);

// Handle product updates
router.post(
    "/:id/update",
    productValidationRules,
    productController.postUpdateProduct
);

// Handle product deletion
router.post("/:id/delete", productController.postDeleteProduct);

// Display a single product
router.get("/:id", productController.getProductById);

module.exports = router;
