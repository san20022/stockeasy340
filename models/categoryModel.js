
import pool from "../config/database.js";

export async function getAllCategories() {
  const result = await pool.query(
    "SELECT * FROM categories ORDER BY name"
  );

  return result.rows;
}

export async function createCategory(name, description) {
  const result = await pool.query(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [name.trim(), description?.trim() || null]
  );

  return result.rows[0];
}

// Update an existing category.
export async function updateCategory(id, name, description) {
  const result = await pool.query(
    `UPDATE categories
     SET name = $1,
         description = $2
     WHERE id = $3
     RETURNING *`,
    [name.trim(), description?.trim() || null, id]
  );

  return result.rows[0];
}

export async function deleteCategory(id) {
  const result = await pool.query(
    "DELETE FROM categories WHERE id = $1 RETURNING id",
    [id]
  );

  return result.rows[0];
}
