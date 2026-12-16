import pool from "../config/database.js";

export async function getAllProducts() {
  const result = await pool.query(`
    SELECT p.*, c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.created_at DESC
  `);
  return result.rows;
}

export async function getProductById(id) {
  const result = await pool.query(
    "SELECT * FROM products WHERE id = $1",
    [id]
  );
  return result.rows[0];
}

export async function createProduct(data, userId) {
  const result = await pool.query(
    `INSERT INTO products
      (name, description, sku, quantity, price,
       low_stock_threshold, category_id, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      data.name,
      data.description || null,
      data.sku || null,
      data.quantity,
      data.price,
      data.low_stock_threshold,
      data.category_id || null,
      userId
    ]
  );
  return result.rows[0];
}

export async function updateProduct(id, data) {
  const result = await pool.query(
    `UPDATE products
     SET name = $1, description = $2, sku = $3,
         quantity = $4, price = $5, low_stock_threshold = $6,
         category_id = $7, updated_at = CURRENT_TIMESTAMP
     WHERE id = $8
     RETURNING *`,
    [
      data.name,
      data.description || null,
      data.sku || null,
      data.quantity,
      data.price,
      data.low_stock_threshold,
      data.category_id || null,
      id
    ]
  );
  return result.rows[0];
}

export async function deleteProduct(id) {
  const result = await pool.query(
    "DELETE FROM products WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows[0];
}
