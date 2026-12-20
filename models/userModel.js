
import pool from "../config/database.js";

export async function findUserByEmail(email) {
  const result = await pool.query(
    `SELECT id, full_name, email, password_hash, role, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] || null;
}

export async function getUserById(userId) {
  const result = await pool.query(
    `SELECT id, full_name, email, role, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  return result.rows[0] || null;
}

export async function getAllUsers() {
  const result = await pool.query(
    `SELECT id, full_name, email, role, created_at
     FROM users
     ORDER BY created_at DESC`
  );

  return result.rows;
}

export async function updateUserRole(userId, role) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const target = await client.query(
      `SELECT id, role
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [userId]
    );

    if (!target.rows.length) {
      await client.query("ROLLBACK");
      return { success: false, reason: "not_found" };
    }

    const currentRole = target.rows[0].role;

    if (currentRole === role) {
      await client.query("COMMIT");
      return { success: true, unchanged: true };
    }

    if (currentRole === "admin" && role !== "admin") {
      const admins = await client.query(
        `SELECT id
         FROM users
         WHERE role = 'admin'
         FOR UPDATE`
      );

      if (admins.rows.length <= 1) {
        await client.query("ROLLBACK");
        return { success: false, reason: "last_admin" };
      }
    }

    await client.query(
      `UPDATE users
       SET role = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [role, userId]
    );

    await client.query("COMMIT");

    return { success: true, unchanged: false };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteUser(userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const target = await client.query(
      `SELECT id, role
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [userId]
    );

    if (!target.rows.length) {
      await client.query("ROLLBACK");
      return { success: false, reason: "not_found" };
    }

    if (target.rows[0].role === "admin") {
      const admins = await client.query(
        `SELECT id
         FROM users
         WHERE role = 'admin'
         FOR UPDATE`
      );

      if (admins.rows.length <= 1) {
        await client.query("ROLLBACK");
        return { success: false, reason: "last_admin" };
      }
    }

    await client.query(
      "DELETE FROM users WHERE id = $1",
      [userId]
    );

    await client.query("COMMIT");

    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createUser(
  fullName,
  email,
  passwordHash,
  role = "customer"
) {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, full_name, email, role, created_at`,
    [fullName, email, passwordHash, role]
  );

  return result.rows[0];
}
