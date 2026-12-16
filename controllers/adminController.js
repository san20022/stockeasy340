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
      users: result.rows
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const { role } = req.body;
    const allowedRoles = ["admin", "employee", "customer"];

    if (!Number.isInteger(userId) || userId <= 0 ||
        !allowedRoles.includes(role)) {
      return res.status(400).send("Invalid user or role.");
    }

    if (userId === Number(req.session.user.id)) {
      return res.status(403).send("You cannot change your own role.");
    }

    if (role !== "admin") {
      const admins = await pool.query(
        "SELECT COUNT(*) FROM users WHERE role = 'admin'"
      );

      const target = await pool.query(
        "SELECT role FROM users WHERE id = $1",
        [userId]
      );

      if (!target.rows.length) {
        return res.status(404).send("User not found.");
      }

      if (target.rows[0].role === "admin" &&
          Number(admins.rows[0].count) <= 1) {
        return res.status(400).send("Cannot remove the last administrator.");
      }
    }

    const result = await pool.query(
      "UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id",
      [role, userId]
    );

    if (!result.rows.length) {
      return res.status(404).send("User not found.");
    }

    res.redirect("/admin/users");
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).send("Invalid user ID.");
    }

    if (userId === Number(req.session.user.id)) {
      return res.status(403).send("You cannot delete your own account.");
    }

    const target = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [userId]
    );

    if (!target.rows.length) {
      return res.status(404).send("User not found.");
    }

    if (target.rows[0].role === "admin") {
      const admins = await pool.query(
        "SELECT COUNT(*) FROM users WHERE role = 'admin'"
      );

      if (Number(admins.rows[0].count) <= 1) {
        return res.status(400).send("Cannot delete the last administrator.");
      }
    }

    await pool.query("DELETE FROM users WHERE id = $1", [userId]);

    res.redirect("/admin/users");
  } catch (error) {
    next(error);
  }
}
