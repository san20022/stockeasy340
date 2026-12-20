
import pool from "../config/database.js";

export async function showDashboard(req, res, next) {
  try {
    const user = req.session.user;
    const isCustomer = user.role === "customer";
    const isAdmin = user.role === "admin";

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

    if (isAdmin) {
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

    let lowStockProducts = [];
    let recentRequests = [];
    let employeeAssignments = [];

    if (!isCustomer) {
      const lowStockResult = await pool.query(`
        SELECT id, name, quantity, low_stock_threshold
        FROM products
        WHERE quantity <= low_stock_threshold
        ORDER BY quantity ASC, name ASC
        LIMIT 5
      `);

      lowStockProducts = lowStockResult.rows;

      const recentRequestsResult = await pool.query(
        `SELECT
           r.id,
           r.status,
           r.created_at,
           u.full_name AS customer_name,
           a.full_name AS assigned_name,
           COUNT(ri.product_id)::int AS item_count
         FROM requests r
         JOIN users u ON r.customer_id = u.id
         LEFT JOIN users a ON r.assigned_to = a.id
         LEFT JOIN request_items ri ON r.id = ri.request_id
         ${isAdmin ? "" : "WHERE r.assigned_to = $1"}
         GROUP BY r.id, u.full_name, a.full_name
         ORDER BY r.created_at DESC
         LIMIT 5`,
        isAdmin ? [] : [user.id]
      );

      recentRequests = recentRequestsResult.rows;

      const employeeAssignmentsResult = await pool.query(
        `SELECT
           u.id,
           u.full_name,
           COUNT(r.id) FILTER (
             WHERE r.status IN ('submitted', 'in_progress')
           )::int AS active_requests
         FROM users u
         LEFT JOIN requests r ON r.assigned_to = u.id
         WHERE u.role = 'employee'
         GROUP BY u.id, u.full_name
         ORDER BY active_requests DESC, u.full_name ASC`
      );

      employeeAssignments = employeeAssignmentsResult.rows;
    }

    res.render("dashboard", {
      user,
      stats,
      lowStockProducts,
      recentRequests,
      employeeAssignments
    });
  } catch (error) {
    next(error);
  }
}
