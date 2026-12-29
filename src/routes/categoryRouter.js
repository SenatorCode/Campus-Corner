const express = require("express");
const categoryController = require("../controllers/categoryController");
const categoryValidationRules = require("../middlewares/categoryValidator");

const router = express.Router();

router.get("/", categoryController.getAllCategories);
router.get("/create", categoryController.getCreateCategory);
router.post("/create", categoryValidationRules, categoryController.postCreateCategory);
router.get("/:id", categoryController.getCategoryById);
router.get("/:id/update", categoryController.getUpdateCategory);
router.post(
  "/:id/update",
  categoryValidationRules,
  categoryController.postUpdateCategory
);
router.post("/:id/delete", categoryController.postDeleteCategory);

module.exports = router;