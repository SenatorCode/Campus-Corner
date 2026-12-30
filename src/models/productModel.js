const pool = require("../config/pool");
const crypto = require("crypto");

async function getAllProducts() {
    const result = await pool.query(`SELECT
    products.*,
    categories.name AS category_name
FROM products
JOIN categories
    ON products.category_id = categories.id
ORDER BY products.created_at DESC`);
    return result.rows;
}

async function getProductById(productId) {
    const result = await pool.query(`SELECT
    products.*,
    categories.name AS category_name
FROM products
JOIN categories
    ON products.category_id = categories.id
WHERE products.id = $1`, [productId]);
    return result.rows[0] ?? null;
}

async function createProduct(
    name,
    description,
    categoryId,
    price,
    quantity,
    expiryDate,
    reorderLevel
) {
    const sku = `CC-${crypto.randomUUID()}`;

    const result = await pool.query(
        `INSERT INTO products (
            name,
            description,
            category_id,
            price,
            quantity,
            expiry_date,
            reorder_level,
            sku
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [
            name,
            description,
            categoryId,
            price,
            quantity,
            expiryDate,
            reorderLevel,
            sku
        ]
    );

    return result.rows[0];
}

async function updateProduct(
    productId,
    name,
    description,
    categoryId,
    price,
    quantity,
    expiryDate,
    reorderLevel
) {
    const result = await pool.query(
        `UPDATE products
        SET name = $1,
            description = $2,
            category_id = $3,
            price = $4,
            quantity = $5,
            expiry_date = $6,
            reorder_level = $7,
            updated_at = NOW()
        WHERE id = $8
        RETURNING *`,
        [
            name,
            description,
            categoryId,
            price,
            quantity,
            expiryDate,
            reorderLevel,
            productId
        ]
    );

    return result.rows[0] ?? null;
}

async function deleteProduct(productId) {
    const result = await pool.query(
        "DELETE FROM products WHERE id = $1 RETURNING *",
        [productId]
    );

    return result.rows[0] ?? null;
}

async function getProductDashboardStats() {
    const result = await pool.query(`
        SELECT
            COUNT(*)::INTEGER AS total_products,

            COUNT(*) FILTER (
                WHERE quantity = 0
            )::INTEGER AS out_of_stock,

            COUNT(*) FILTER (
                WHERE quantity > 0
                AND quantity <= reorder_level
            )::INTEGER AS low_stock

        FROM products
    `);

    return result.rows[0];
}

async function getLowStockProducts() {
    const result = await pool.query(`
        SELECT
            products.id,
            products.name,
            products.sku,
            products.quantity,
            products.reorder_level,
            categories.name AS category_name
        FROM products
        JOIN categories
            ON products.category_id = categories.id
        WHERE products.quantity > 0
            AND products.quantity <= products.reorder_level
        ORDER BY products.quantity ASC
    `);

    return result.rows;
}

async function getExpiringProducts() {
    const result = await pool.query(`
        SELECT
            products.id,
            products.name,
            products.sku,
            products.expiry_date,
            products.quantity,
            categories.name AS category_name
        FROM products
        JOIN categories
            ON products.category_id = categories.id
        WHERE products.expiry_date IS NOT NULL
            AND products.expiry_date <= CURRENT_DATE + INTERVAL '30 days'
        ORDER BY products.expiry_date ASC
    `);

    return result.rows;
}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductDashboardStats,
    getLowStockProducts,
    getExpiringProducts
};