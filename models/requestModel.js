
import pool from "../config/database.js";

export async function getAvailableProducts() {
  const result = await pool.query(
    "SELECT id, name, price, quantity FROM products WHERE quantity > 0 ORDER BY name"
  );

  return result.rows;
}

export async function createRequest(customerId, items, notes) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const requestResult = await client.query(
      `INSERT INTO requests (customer_id, status, notes)
       VALUES ($1, 'submitted', $2)
       RETURNING *`,
      [customerId, notes || null]
    );

    const request = requestResult.rows[0];

    for (const item of items) {
      const product = await client.query(
        "SELECT id, price, quantity FROM products WHERE id = $1 FOR UPDATE",
        [item.product_id]
      );

      if (
        !product.rows[0] ||
        Number(product.rows[0].quantity) < item.quantity
      ) {
        throw new Error("Insufficient inventory for one or more products.");
      }

      await client.query(
        `INSERT INTO request_items
         (request_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [request.id, item.product_id, item.quantity, product.rows[0].price]
      );
    }

    await client.query(
      `INSERT INTO request_history
       (request_id, changed_by, old_status, new_status, notes)
       VALUES ($1, $2, NULL, 'submitted', 'Request created')`,
      [request.id, customerId]
    );

    await client.query("COMMIT");

    return request;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getCustomerRequests(customerId) {
  const result = await pool.query(
    `SELECT
       r.*,
       u.full_name AS assigned_name,
       COALESCE(
         JSON_AGG(
           JSON_BUILD_OBJECT(
             'product_id', p.id,
             'product_name', p.name,
             'quantity', ri.quantity,
             'unit_price', ri.unit_price
           )
         ) FILTER (WHERE ri.product_id IS NOT NULL),
         '[]'
       ) AS requested_products
     FROM requests r
     LEFT JOIN users u ON r.assigned_to = u.id
     LEFT JOIN request_items ri ON r.id = ri.request_id
     LEFT JOIN products p ON ri.product_id = p.id
     WHERE r.customer_id = $1
     GROUP BY r.id, u.full_name
     ORDER BY r.created_at DESC`,
    [customerId]
  );

  return result.rows;
}

export async function getAllRequests() {
  const result = await pool.query(
    `SELECT
       r.*,
       u.full_name AS customer_name,
       a.full_name AS assigned_name,
       COALESCE(
         JSON_AGG(
           JSON_BUILD_OBJECT(
             'product_id', p.id,
             'product_name', p.name,
             'quantity', ri.quantity,
             'unit_price', ri.unit_price
           )
         ) FILTER (WHERE ri.product_id IS NOT NULL),
         '[]'
       ) AS requested_products
     FROM requests r
     JOIN users u ON r.customer_id = u.id
     LEFT JOIN users a ON r.assigned_to = a.id
     LEFT JOIN request_items ri ON r.id = ri.request_id
     LEFT JOIN products p ON ri.product_id = p.id
     GROUP BY r.id, u.full_name, a.full_name
     ORDER BY r.created_at DESC`
  );

  return result.rows;
}

export async function updateRequestStatus(id, status, userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const current = await client.query(
      "SELECT status FROM requests WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (!current.rows[0]) {
      throw new Error("Request not found.");
    }

    const oldStatus = current.rows[0].status;

    if (oldStatus === status) {
      await client.query("COMMIT");
      return current.rows[0];
    }

    if (oldStatus === "completed" && status !== "completed") {
      throw new Error("Completed requests cannot be reopened.");
    }

    if (oldStatus !== "completed" && status === "completed") {
      const items = await client.query(
        "SELECT product_id, quantity FROM request_items WHERE request_id = $1",
        [id]
      );

      if (items.rows.length === 0) {
        throw new Error("Cannot complete a request without items.");
      }

      for (const item of items.rows) {
        const result = await client.query(
          `UPDATE products
           SET quantity = quantity - $1,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $2 AND quantity >= $1
           RETURNING id`,
          [item.quantity, item.product_id]
        );

        if (result.rowCount === 0) {
          throw new Error(
            "Insufficient inventory to complete this request."
          );
        }
      }
    }

    const updated = await client.query(
      `UPDATE requests
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    await client.query(
      `INSERT INTO request_history
       (request_id, changed_by, old_status, new_status)
       VALUES ($1, $2, $3, $4)`,
      [id, userId, oldStatus, status]
    );

    await client.query("COMMIT");

    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function assignRequest(id, employeeId, assignedBy) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const employee = await client.query(
      "SELECT id, full_name FROM users WHERE id = $1 AND role = 'employee'",
      [employeeId]
    );

    if (!employee.rows[0]) {
      throw new Error("Selected employee does not exist.");
    }

    const request = await client.query(
      `SELECT id, status, assigned_to
       FROM requests
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (!request.rows[0]) {
      throw new Error("Request not found.");
    }

    if (request.rows[0].status === "completed") {
      throw new Error("Completed requests cannot be reassigned.");
    }

    if (Number(request.rows[0].assigned_to) === Number(employeeId)) {
      await client.query("COMMIT");
      return request.rows[0];
    }

    await client.query(
      `UPDATE requests
       SET assigned_to = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [employeeId, id]
    );

    await client.query(
      `INSERT INTO request_history
       (request_id, changed_by, old_status, new_status, notes)
       VALUES ($1, $2, $3, $3, $4)`,
      [
        id,
        assignedBy,
        request.rows[0].status,
        "Request assigned to employee #" + employeeId
      ]
    );

    await client.query("COMMIT");

    return {
      ...request.rows[0],
      assigned_to: employeeId,
      assigned_employee_name: employee.rows[0].full_name
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getRequestForEdit(requestId, customerId) {
  const result = await pool.query(
    `SELECT
       r.id,
       r.customer_id,
       r.status,
       r.notes,
       ri.product_id,
       ri.quantity,
       p.name AS product_name,
       p.price,
       p.quantity AS available_quantity
     FROM requests r
     LEFT JOIN request_items ri ON r.id = ri.request_id
     LEFT JOIN products p ON ri.product_id = p.id
     WHERE r.id = $1
       AND r.customer_id = $2`,
    [requestId, customerId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return {
    id: result.rows[0].id,
    customer_id: result.rows[0].customer_id,
    status: result.rows[0].status,
    notes: result.rows[0].notes,
    items: result.rows
      .filter(row => row.product_id !== null)
      .map(row => ({
        product_id: row.product_id,
        quantity: row.quantity,
        product_name: row.product_name,
        price: row.price,
        available_quantity: row.available_quantity
      }))
  };
}

export async function updateCustomerRequest(
  requestId,
  customerId,
  items,
  notes
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const requestResult = await client.query(
      `SELECT id, status
       FROM requests
       WHERE id = $1 AND customer_id = $2
       FOR UPDATE`,
      [requestId, customerId]
    );

    if (!requestResult.rows[0]) {
      throw new Error("Request not found or access denied.");
    }

    if (requestResult.rows[0].status !== "submitted") {
      throw new Error("Only submitted requests can be edited.");
    }

    if (!items.length) {
      throw new Error("At least one product is required.");
    }

    const validatedProducts = [];

    for (const item of items) {
      const productResult = await client.query(
        `SELECT id, price, quantity
         FROM products
         WHERE id = $1
         FOR UPDATE`,
        [item.product_id]
      );

      const product = productResult.rows[0];

      if (
        !product ||
        Number(product.quantity) < item.quantity
      ) {
        throw new Error("Insufficient inventory for one or more products.");
      }

      validatedProducts.push({
        ...item,
        price: product.price
      });
    }

    await client.query(
      "DELETE FROM request_items WHERE request_id = $1",
      [requestId]
    );

    for (const item of validatedProducts) {
      await client.query(
        `INSERT INTO request_items
         (request_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [requestId, item.product_id, item.quantity, item.price]
      );
    }

    await client.query(
      `UPDATE requests
       SET notes = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [notes || null, requestId]
    );

    await client.query(
      `INSERT INTO request_history
       (request_id, changed_by, old_status, new_status, notes)
       VALUES ($1, $2, 'submitted', 'submitted', $3)`,
      [
        requestId,
        customerId,
        "Customer updated request details."
      ]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function cancelCustomerRequest(requestId, customerId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const requestResult = await client.query(
      `SELECT id, status
       FROM requests
       WHERE id = $1 AND customer_id = $2
       FOR UPDATE`,
      [requestId, customerId]
    );

    if (!requestResult.rows[0]) {
      throw new Error("Request not found or access denied.");
    }

    const oldStatus = requestResult.rows[0].status;

    if (oldStatus !== "submitted") {
      throw new Error("Only submitted requests can be cancelled.");
    }

    const updated = await client.query(
      `UPDATE requests
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [requestId]
    );

    await client.query(
      `INSERT INTO request_history
       (request_id, changed_by, old_status, new_status, notes)
       VALUES ($1, $2, $3, 'cancelled', $4)`,
      [
        requestId,
        customerId,
        oldStatus,
        "Customer cancelled request."
      ]
    );

    await client.query("COMMIT");

    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getRequestHistory(requestId) {
  const result = await pool.query(
    `SELECT
       h.*,
       u.full_name AS changed_by_name,
       CASE
         WHEN h.notes LIKE 'Request assigned to employee #%'
         THEN (
           SELECT assigned_employee.full_name
           FROM users assigned_employee
           WHERE assigned_employee.id =
             CAST(
               SUBSTRING(h.notes FROM '#([0-9]+)') AS INTEGER
             )
         )
         ELSE NULL
       END AS assigned_employee_name
     FROM request_history h
     LEFT JOIN users u ON h.changed_by = u.id
     WHERE h.request_id = $1
     ORDER BY h.changed_at ASC`,
    [requestId]
  );

  return result.rows;
}

export async function getRequestById(requestId) {
  const result = await pool.query(
    "SELECT id, customer_id FROM requests WHERE id = $1",
    [requestId]
  );

  return result.rows[0];
}

export async function getEmployees() {
  const result = await pool.query(
    `SELECT id, full_name, email
     FROM users
     WHERE role = 'employee'
     ORDER BY full_name`
  );

  return result.rows;
}
