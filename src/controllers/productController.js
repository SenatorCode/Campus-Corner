const productModel = require("../models/productModel");
const categoryModel = require("../models/categoryModel");
const { validationResult, matchedData } = require("express-validator");

async function getAllProducts(req, res) {
    try {
        const products = await productModel.getAllProducts();

        res.render("products/index", {
            title: "Products | Campus Corner",
            products,
        });
    } catch (error) {
        console.error("Error retrieving products:", error);

        res.status(500).send("Unable to retrieve products.");
    }
}

async function getProductById(req, res) {
    const productId = req.params.id;

    try {
        const product = await productModel.getProductById(productId);

        if (!product) {
            return res.status(404).send("Product not found.");
        }

        res.render("products/show", {
            title: `Product Details | ${product.name}`,
            product,
        });
    } catch (error) {
        console.error("Error retrieving product:", error);
        res.status(500).send("Unable to retrieve product.");
    }
}

async function getCreateProduct(req, res) {
    try {
        const categories = await categoryModel.getAllCategories();

        res.render("products/create", {
            title: "Create Product | Campus Corner",
            categories,
            errors: [],
            oldInput: {}
        });
    } catch (error) {
        console.error("Error retrieving categories:", error);
        res.status(500).send("Unable to retrieve categories.");
    }
}


async function postCreateProduct(req, res) {
    try {
        // 1. Check validation errors
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            const categories = await categoryModel.getAllCategories();

            return res.status(400).render("products/create", {
                title: "Create Product | Campus Corner",
                categories,
                errors: errors.array(),
                oldInput: req.body
            });
        }

        // 2. Retrieve validated form data
        const {
            name,
            description,
            price,
            categoryId,
            quantity,
            expiryDate,
            reorderLevel
        } = matchedData(req, { locations: ["body"] });

        // 3. Check whether the category exists
        const category = await categoryModel.getCategoryById(categoryId);

        if (!category) {
            const categories = await categoryModel.getAllCategories();

            return res.status(400).render("products/create", {
                title: "Create Product | Campus Corner",
                categories,
                errors: [{ msg: "The selected category does not exist." }],
                oldInput: req.body
            });
        }

        // 4. Enforce the expiry-date requirement
        if (category.requires_expiry && !expiryDate) {
            const categories = await categoryModel.getAllCategories();

            return res.status(400).render("products/create", {
                title: "Create Product | Campus Corner",
                categories,
                errors: [{
                    msg: `${category.name} requires an expiry date.`
                }],
                oldInput: req.body
            });
        }

        // 5. Create the product
        const newProduct = await productModel.createProduct(
            name,
            description || null,
            categoryId,
            price,
            quantity,
            expiryDate || null,
            reorderLevel
        );

        // 6. Redirect to the newly created product
        return res.redirect(`/products/${newProduct.id}`);

    } catch (error) {
        console.error("Error creating product:", error);
        return res.status(500).send("Unable to create product.");
    }
}

async function getUpdateProduct(req, res) {
    const productId = req.params.id;

    try {
        const product = await productModel.getProductById(productId);

        if (!product) {
            return res.status(404).send("Product not found.");
        }

        const categories = await categoryModel.getAllCategories();

        res.render("products/update", {
            title: `Update Product | ${product.name}`,
            product,
            categories,
            errors: [],
            oldInput: {}
        });
    } catch (error) {
        console.error("Error retrieving product for update:", error);
        res.status(500).send("Unable to retrieve product for update.");
    }
}


async function postUpdateProduct(req, res) {
    const productId = req.params.id;

    try {
        // 1. Check whether the product exists
        const product = await productModel.getProductById(productId);

        if (!product) {
            return res.status(404).send("Product not found.");
        }

        // 2. Check validation errors
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            const categories = await categoryModel.getAllCategories();

            return res.status(400).render("products/update", {
                title: `Update Product | ${product.name}`,
                product,
                categories,
                errors: errors.array(),
                oldInput: req.body
            });
        }

        // 3. Retrieve validated form data
        const {
            name,
            description,
            price,
            categoryId,
            quantity,
            expiryDate,
            reorderLevel
        } = matchedData(req, { locations: ["body"] });

        // 4. Check whether the category exists
        const category = await categoryModel.getCategoryById(categoryId);

        if (!category) {
            const categories = await categoryModel.getAllCategories();

            return res.status(400).render("products/update", {
                title: `Update Product | ${product.name}`,
                product,
                categories,
                errors: [{ msg: "The selected category does not exist." }],
                oldInput: req.body
            });
        }

        // 5. Enforce the expiry-date requirement
        if (category.requires_expiry && !expiryDate) {
            const categories = await categoryModel.getAllCategories();

            return res.status(400).render("products/update", {
                title: `Update Product | ${product.name}`,
                product,
                categories,
                errors: [{
                    msg: `${category.name} requires an expiry date.`
                }],
                oldInput: req.body
            });
        }

        // 6. Update the product
        const updatedProduct = await productModel.updateProduct(
            productId,
            name,
            description || null,
            categoryId,
            price,
            quantity,
            expiryDate || null,
            reorderLevel
        );

        if (!updatedProduct) {
            return res.status(404).send("Product not found.");
        }

        // 7. Redirect to the updated product
        return res.redirect(`/products/${updatedProduct.id}`);

    } catch (error) {
        console.error("Error updating product:", error);
        return res.status(500).send("Unable to update product.");
    }
}

async function postDeleteProduct(req, res) {
    const productId = req.params.id;

    try {
        const deletedProduct = await productModel.deleteProduct(productId);

        if (!deletedProduct) {
            return res.status(404).send("Product not found.");
        }

        return res.redirect("/products");

    } catch (error) {
        console.error("Error deleting product:", error);
        return res.status(500).send("Unable to delete product.");
    }
}

module.exports = {
    getAllProducts,
    getProductById,
    getCreateProduct,
    postCreateProduct,
    getUpdateProduct,
    postUpdateProduct,
    postDeleteProduct,
};