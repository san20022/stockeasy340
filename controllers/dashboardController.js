import pool from "../config/database.js";

export async function showDashboard(req, res, next) {
  try {
    const user = req.session.user;
    const isCustomer = user.role === "customer";

    const productResult = await pool.query(`
      SELECT
        COUNT(*)::int AS total_products,
        COUNT(*) FILTER (
          WHERE quantity <= low_stock_threshold
        )::int AS low_stock,
        COUNT(*) FILTER (
          WHERE quantity = 0
        )::int AS out_of_stock
      FROM products
    `);

    let requestResult;

    if (isCustomer) {
      requestResult = await pool.query(
        `SELECT
           COUNT(*)::int AS total_requests,
           COUNT(*) FILTER (WHERE status = 'submitted')::int AS submitted,
           COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
           COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
           COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled
         FROM requests
         WHERE customer_id = $1`,
        [user.id]
      );
    } else {
      requestResult = await pool.query(`
        SELECT
          COUNT(*)::int AS total_requests,
          COUNT(*) FILTER (WHERE status = 'submitted')::int AS submitted,
          COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
          COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
          COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled
        FROM requests
      `);
    }

    let totalUsers = null;

    if (user.role === "admin") {
      const usersResult = await pool.query(`
        SELECT COUNT(*)::int AS total_users
        FROM users
      `);

      totalUsers = usersResult.rows[0].total_users;
    }

    const stats = {
      ...productResult.rows[0],
      ...requestResult.rows[0],
      total_users: totalUsers
    };

    res.render("dashboard", { user, stats });
  } catch (error) {
    next(error);
  }
}
