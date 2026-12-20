
import pool from "../config/database.js";

function validId(id) {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0;
}

function validateProductData(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid product information.");
  }

  const name =
    typeof data.name === "string" ? data.name.trim() : "";

  const sku =
    typeof data.sku === "string" ? data.sku.trim() : "";

  const quantity = Number(data.quantity);
  const price = Number(data.price);
  const lowStockThreshold = Number(data.low_stock_threshold);

  const categoryId =
    data.category_id === null || data.category_id === ""
      ? null
      : Number(data.category_id);

  if (name.length < 2 || name.length > 100) {
    throw new Error("Product name must be between 2 and 100 characters.");
  }

  if (sku.length > 50) {
    throw new Error("SKU cannot exceed 50 characters.");
  }

  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new Error("Product quantity must be a valid non-negative integer.");
  }

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Product price must be a valid non-negative number.");
  }

  if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
    throw new Error("Low stock threshold must be a non-negative integer.");
  }

  if (
    categoryId !== null &&
    (!Number.isSafeInteger(categoryId) || categoryId <= 0)
  ) {
    throw new Error("Invalid product category.");
  }

  return {
    name,
    description:
      typeof data.description === "string"
        ? data.description.trim() || null
        : null,
    sku: sku || null,
    quantity,
    price,
    low_stock_threshold: lowStockThreshold,
    category_id: categoryId
  };
}

export async function getAllProducts() {
  const result = await pool.query(`
    SELECT
      p.*,
      c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.created_at DESC
  `);

  return result.rows;
}

export async function getProductById(id) {
  if (!validId(id)) {
    return null;
  }

  const result = await pool.query(
    "SELECT * FROM products WHERE id = $1",
    [Number(id)]
  );

  return result.rows[0] || null;
}

export async function createProduct(data, userId) {
  if (!validId(userId)) {
    throw new Error("Invalid user.");
  }

  const product = validateProductData(data);

  const result = await pool.query(
    `INSERT INTO products
      (
        name,
        description,
        sku,
        quantity,
        price,
        low_stock_threshold,
        category_id,
        created_by
      )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      product.name,
      product.description,
      product.sku,
      product.quantity,
      product.price,
      product.low_stock_threshold,
      product.category_id,
      Number(userId)
    ]
  );

  return result.rows[0];
}

export async function updateProduct(id, data) {
  if (!validId(id)) {
    return null;
  }

  const product = validateProductData(data);

  const result = await pool.query(
    `UPDATE products
     SET
       name = $1,
       description = $2,
       sku = $3,
       quantity = $4,
       price = $5,
       low_stock_threshold = $6,
       category_id = $7,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $8
     RETURNING *`,
    [
      product.name,
      product.description,
      product.sku,
      product.quantity,
      product.price,
      product.low_stock_threshold,
      product.category_id,
      Number(id)
    ]
  );

  return result.rows[0] || null;
}

export async function deleteProduct(id) {
  if (!validId(id)) {
    return null;
  }

  const result = await pool.query(
    `DELETE FROM products
     WHERE id = $1
     RETURNING id`,
    [Number(id)]
  );

  return result.rows[0] || null;
}
