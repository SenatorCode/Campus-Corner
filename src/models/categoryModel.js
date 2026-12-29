
const pool = require("../config/pool");


async function getAllCategories() {
  const result = await pool.query(`
    SELECT
      categories.*,
      COUNT(products.id)::INTEGER AS product_count
    FROM categories
    LEFT JOIN products
      ON categories.id = products.category_id
    GROUP BY categories.id
    ORDER BY categories.name ASC
  `);

  return result.rows;
}

async function createCategory(name, description, requires_expiry) {
  const result = await pool.query(
    "INSERT INTO categories (name, description, requires_expiry) VALUES ($1, $2, $3) RETURNING *", [name, description, requires_expiry]
  );
  return result.rows[0];
}


async function getCategoryById(id) {
  const result = await pool.query(
    `SELECT
       categories.*,
       COUNT(products.id)::INTEGER AS product_count
     FROM categories
     LEFT JOIN products
       ON categories.id = products.category_id
     WHERE categories.id = $1
     GROUP BY categories.id`,
    [id]
  );

  return result.rows[0] ?? null;
}


async function updateCategory(id, name, description, requires_expiry) {
  const result = await pool.query(
    "UPDATE categories SET name = $1, description = $2, requires_expiry = $3 WHERE id = $4 RETURNING *",
    [name, description, requires_expiry, id]
  );
  return result.rows[0] ?? null;
}

async function deleteCategorySafely(categoryId, confirmation) {
  const client = await pool.connect();

  try {
    // Start transaction
    await client.query("BEGIN");

    // Lock the category row
    const categoryResult = await client.query(
      "SELECT * FROM categories WHERE id = $1 FOR UPDATE",
      [categoryId]
    );

    // Check if category exists
    if (categoryResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not_found" };
    }

    // Count associated products
    const countResult = await client.query(
      "SELECT COUNT(*) FROM products WHERE category_id = $1",
      [categoryId]
    );

    const productCount = Number(countResult.rows[0].count);

    // Prevent deletion without confirmation
    if (productCount > 0 && !confirmation) {
      await client.query("ROLLBACK");
      return {
        status: "has_products",
        productCount
      };
    }

    // Delete category
    const deleteResult = await client.query(
      "DELETE FROM categories WHERE id = $1 RETURNING *",
      [categoryId]
    );

    // Save transaction
    await client.query("COMMIT");

    return {
      status: "deleted",
      category: deleteResult.rows[0]
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
}


module.exports = {
  getAllCategories,
  createCategory,
  getCategoryById,
  deleteCategorySafely,
  updateCategory
};
