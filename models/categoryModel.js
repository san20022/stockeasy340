
import pool from "../config/database.js";

function validateCategoryData(name, description) {
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 100
  ) {
    throw new Error("Category name must be between 2 and 100 characters.");
  }

  if (
    description !== null &&
    description !== undefined &&
    (typeof description !== "string" || description.length > 500)
  ) {
    throw new Error("Category description cannot exceed 500 characters.");
  }
}

function validateId(id) {
  if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
    throw new Error("Invalid category identifier.");
  }
}

export async function getAllCategories() {
  const result = await pool.query(
    `SELECT id, name, description
     FROM categories
     ORDER BY name ASC`
  );

  return result.rows;
}

export async function createCategory(name, description = null) {
  validateCategoryData(name, description);

  const result = await pool.query(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING id, name, description`,
    [name.trim(), description?.trim() || null]
  );

  return result.rows[0];
}

export async function updateCategory(id, name, description = null) {
  validateId(id);
  validateCategoryData(name, description);

  const result = await pool.query(
    `UPDATE categories
     SET name = $1,
         description = $2
     WHERE id = $3
     RETURNING id, name, description`,
    [name.trim(), description?.trim() || null, Number(id)]
  );

  return result.rows[0] || null;
}

export async function deleteCategory(id) {
  validateId(id);

  const result = await pool.query(
    `DELETE FROM categories
     WHERE id = $1
     RETURNING id`,
    [Number(id)]
  );

  return result.rows[0] || null;
}
