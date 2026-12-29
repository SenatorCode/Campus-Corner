
const categoryModel = require("../models/categoryModel");
const { validationResult, matchedData } = require("express-validator");

async function getAllCategories(req, res) {
  try {
    const categories = await categoryModel.getAllCategories();

    res.render("categories/index", {
      title: "Categories | Campus Corner",
      categories,
    });
  } catch (error) {
    console.error("Error retrieving categories:", error);

    res.status(500).send("Unable to retrieve categories.");
  }
}

function getCreateCategory(req, res) {
  res.render("categories/create", {
    title: "Create Category | Campus Corner",
    errors: [],
    oldInput: {}
  });
}

async function postCreateCategory(req, res) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("categories/create", {
      title: "Create Category | Campus Corner",
      errors: errors.array(),
      oldInput: req.body
    });
  }

  const data = matchedData(req);

  const {
    name,
    description,
    requires_expiry
  } = data;

  const requiresExpiry = requires_expiry ?? false;

  try {
    await categoryModel.createCategory(
      name,
      description,
      requiresExpiry
    );

    res.redirect("/categories");
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).send("Unable to create category.");
  }
}

async function getCategoryById(req, res) {
    const { id } = req.params;

    try {
        const category = await categoryModel.getCategoryById(id);

        if (!category) {
            return res.status(404).send("Category not found.");
        }

        res.render("categories/show", {
            title: `${category.name} | Campus Corner`,
            category
        });

    } catch (error) {
        console.error("Error fetching category:", error);
        res.status(500).send("Unable to retrieve category.");
    }
}

async function getUpdateCategory(req, res) {
  const { id } = req.params;

  try {
    const category = await categoryModel.getCategoryById(id);

    if (!category) {
      return res.status(404).send("Category not found.");
    }

    res.render("categories/update", {
      title: `Update ${category.name} | Campus Corner`,
      category,
      errors: [],
      oldInput: {}
    });

  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).send("Unable to retrieve category.");
  }
}


async function postUpdateCategory(req, res) {
  const { id } = req.params;

  try {
    const category = await categoryModel.getCategoryById(id);

    if (!category) {
      return res.status(404).send("Category not found.");
    }

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("categories/update", {
        title: `Update ${category.name} | Campus Corner`,
        errors: errors.array(),
        oldInput: req.body,
        category
      });
    }

    const data = matchedData(req);

    const {
      name,
      description,
      requires_expiry
    } = data;

    const requiresExpiry = requires_expiry ?? false;

    const updatedCategory = await categoryModel.updateCategory(
      id,
      name,
      description,
      requiresExpiry
    );

    if (!updatedCategory) {
      return res.status(404).send("Category not found.");
    }

    return res.redirect(`/categories/${id}`);

  } catch (error) {
    console.error("Error updating category:", error);
    return res.status(500).send("Unable to update category.");
  }
}



async function postDeleteCategory(req, res) {
  const { id } = req.params;

  const confirmation = req.body.deleteProducts === "true";

  try {
    const result = await categoryModel.deleteCategorySafely(
      id,
      confirmation
    );

    if (result.status === "not_found") {
      return res.status(404).send("Category not found.");
    }

    if (result.status === "has_products") {
      return res.status(400).send(
        `This category contains ${result.productCount} products. Confirm deletion to proceed.`
      );
    }

    return res.redirect("/categories");

  } catch (error) {
    console.error("Error deleting category:", error);
    return res.status(500).send("Unable to delete category.");
  }
}


module.exports = {
  getCreateCategory,
  getAllCategories,
  postCreateCategory,
  getCategoryById,
  getUpdateCategory,
  postUpdateCategory,
  postDeleteCategory
};
