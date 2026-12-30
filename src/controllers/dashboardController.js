const productModel = require("../models/productModel");
const categoryModel = require("../models/categoryModel");

async function getDashboard(req, res) {
    try {
        const productStats = await productModel.getProductDashboardStats();
        const categories = await categoryModel.getAllCategories();

        const totalCategories = categories.length;

        return res.render("dashboard", {
            title: "Dashboard | Campus Corner",
            productStats,
            totalCategories,
        });

    } catch (error) {
        console.error("Error loading dashboard:", error);
        return res.status(500).send("Unable to load dashboard.");
    }
}

module.exports = {
  getDashboard,
};