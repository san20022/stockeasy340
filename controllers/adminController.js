
import pool from "../config/database.js";

export async function showUsers(req, res, next) {
  try {
    const result = await pool.query(`
      SELECT id, full_name, email, role, created_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.render("admin/users", {
      user: req.session.user,
      users: result.rows,
      error: req.query.error || null,
      success: req.query.success || null
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const role = req.body.role;
    const allowedRoles = ["admin", "employee", "customer"];

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !allowedRoles.includes(role)
    ) {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent("Invalid user or role.")
      );
    }

    if (userId === Number(req.session.user.id)) {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent("You cannot change your own role.")
      );
    }

    const target = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [userId]
    );

    if (!target.rows.length) {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent("User not found.")
      );
    }

    if (
      target.rows[0].role === "admin" &&
      role !== "admin"
    ) {
      const admins = await pool.query(
        "SELECT COUNT(*) FROM users WHERE role = 'admin'"
      );

      if (Number(admins.rows[0].count) <= 1) {
        return res.redirect(
          "/admin/users?error=" +
          encodeURIComponent("Cannot remove the last administrator.")
        );
      }
    }

    await pool.query(
      `UPDATE users
       SET role = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [role, userId]
    );

    res.redirect(
      "/admin/users?success=" +
      encodeURIComponent("User role updated successfully.")
    );
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent("Invalid user ID.")
      );
    }

    if (userId === Number(req.session.user.id)) {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent("You cannot delete your own account.")
      );
    }

    const target = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [userId]
    );

    if (!target.rows.length) {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent("User not found.")
      );
    }

    if (target.rows[0].role === "admin") {
      const admins = await pool.query(
        "SELECT COUNT(*) FROM users WHERE role = 'admin'"
      );

      if (Number(admins.rows[0].count) <= 1) {
        return res.redirect(
          "/admin/users?error=" +
          encodeURIComponent("Cannot delete the last administrator.")
        );
      }
    }

    await pool.query(
      "DELETE FROM users WHERE id = $1",
      [userId]
    );

    res.redirect(
      "/admin/users?success=" +
      encodeURIComponent("User deleted successfully.")
    );
  } catch (error) {
    if (error.code === "23503") {
      return res.redirect(
        "/admin/users?error=" +
        encodeURIComponent(
          "This user cannot be deleted because their account is associated with existing records."
        )
      );
    }

    next(error);
  }
}
