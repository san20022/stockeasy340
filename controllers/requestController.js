
import {
  getAvailableProducts,
  createRequest,
  getCustomerRequests,
  getAllRequests,
  updateRequestStatus,
  getRequestHistory,
  getRequestById,
  getEmployees,
  assignRequest,
  getRequestForEdit,
  updateCustomerRequest,
  cancelCustomerRequest
} from "../models/requestModel.js";

function getRequestStats(requests) {
  return {
    total: requests.length,
    submitted: requests.filter(r => r.status === "submitted").length,
    inProgress: requests.filter(r => r.status === "in_progress").length,
    completed: requests.filter(r => r.status === "completed").length,
    cancelled: requests.filter(r => r.status === "cancelled").length
  };
}

export async function showNewRequest(req, res, next) {
  try {
    const products = await getAvailableProducts();

    res.render("requests/new", {
      user: req.session.user,
      products,
      error: null
    });
  } catch (error) {
    next(error);
  }
}

export async function submitRequest(req, res, next) {
  try {
    const productIds = Array.isArray(req.body.product_id)
      ? req.body.product_id
      : [req.body.product_id];

    const quantities = Array.isArray(req.body.quantity)
      ? req.body.quantity
      : [req.body.quantity];

    const items = productIds.map((id, index) => ({
      product_id: Number(id),
      quantity: Number(quantities[index])
    }));

    if (
      items.length === 0 ||
      items.some(item =>
        !Number.isInteger(item.product_id) ||
        item.product_id <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      )
    ) {
      const products = await getAvailableProducts();

      return res.status(400).render("requests/new", {
        user: req.session.user,
        products,
        error: "Select valid products and quantities."
      });
    }

    await createRequest(
      req.session.user.id,
      items,
      req.body.notes
    );

    res.redirect("/requests");
  } catch (error) {
    if (error.message.toLowerCase().includes("inventory")) {
      const products = await getAvailableProducts();

      return res.status(400).render("requests/new", {
        user: req.session.user,
        products,
        error: error.message
      });
    }

    next(error);
  }
}

export async function showCustomerRequests(req, res, next) {
  try {
    const requests = await getCustomerRequests(req.session.user.id);

    res.render("requests/index", {
      requests,
      user: req.session.user,
      stats: getRequestStats(requests)
    });
  } catch (error) {
    next(error);
  }
}

// Display the edit form for a customer's own request.
export async function showEditRequest(req, res, next) {
  try {
    const request = await getRequestForEdit(
      req.params.id,
      req.session.user.id
    );

    if (!request) {
      return res.status(404).send("Request not found.");
    }

    if (request.status !== "submitted") {
      return res.status(403).send(
        "Only submitted requests can be edited."
      );
    }

    const products = await getAvailableProducts();

    res.render("requests/edit", {
      user: req.session.user,
      request,
      products,
      error: null
    });
  } catch (error) {
    next(error);
  }
}

// Save changes to a customer's own request.
export async function editCustomerRequest(req, res, next) {
  try {
    const productIds = Array.isArray(req.body.product_id)
      ? req.body.product_id
      : [req.body.product_id];

    const quantities = Array.isArray(req.body.quantity)
      ? req.body.quantity
      : [req.body.quantity];

    const items = productIds.map((id, index) => ({
      product_id: Number(id),
      quantity: Number(quantities[index])
    }));

    if (
      items.length === 0 ||
      items.some(item =>
        !Number.isInteger(item.product_id) ||
        item.product_id <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      )
    ) {
      return res.status(400).send(
        "Select valid products and quantities."
      );
    }

    await updateCustomerRequest(
      req.params.id,
      req.session.user.id,
      items,
      req.body.notes
    );

    res.redirect("/requests");
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).send(error.message);
    }

    if (
      error.message.includes("submitted") ||
      error.message.includes("inventory") ||
      error.message.includes("required")
    ) {
      return res.status(400).send(error.message);
    }

    next(error);
  }
}

// Cancel a customer's own submitted request.
export async function cancelCustomerRequestAction(req, res, next) {
  try {
    await cancelCustomerRequest(
      req.params.id,
      req.session.user.id
    );

    res.redirect("/requests");
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).send(error.message);
    }

    if (error.message.includes("cancelled")) {
      return res.status(400).send(error.message);
    }

    next(error);
  }
}

export async function showAllRequests(req, res, next) {
  try {
    const requests = await getAllRequests();
    const employees = await getEmployees();

    res.render("requests/admin", {
      requests,
      employees,
      user: req.session.user,
      stats: getRequestStats(requests),
      error: req.query.error || null
    });
  } catch (error) {
    next(error);
  }
}

export async function assignRequestToEmployee(req, res, next) {
  try {
    const employeeId = Number(req.body.employee_id);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).send("Select a valid employee.");
    }

    await assignRequest(
      req.params.id,
      employeeId,
      req.session.user.id
    );

    res.redirect("/requests/manage");
  } catch (error) {
    next(error);
  }
}

export async function changeRequestStatus(req, res, next) {
  try {
    const allowed = [
      "submitted",
      "in_progress",
      "completed",
      "cancelled"
    ];

    const status = req.body.status;

    if (!allowed.includes(status)) {
      return res.redirect(
        "/requests/manage?error=Invalid%20request%20status."
      );
    }

    await updateRequestStatus(
      req.params.id,
      status,
      req.session.user.id
    );

    res.redirect("/requests/manage");
  } catch (error) {
    console.error("REQUEST STATUS UPDATE ERROR:", error.message);

    const message = encodeURIComponent(
      error.message || "Unable to update request status."
    );

    res.redirect(`/requests/manage?error=${message}`);
  }
}

export async function showRequestHistory(req, res, next) {
  try {
    const request = await getRequestById(req.params.id);

    if (!request) {
      return res.status(404).send("Request not found.");
    }

    const user = req.session.user;
    const isStaff = ["admin", "employee"].includes(user.role);
    const isOwner =
      Number(request.customer_id) === Number(user.id);

    if (!isStaff && !isOwner) {
      return res.status(403).send("Access denied.");
    }

    const history = await getRequestHistory(req.params.id);

    res.render("requests/history", {
      history,
      requestId: req.params.id,
      isStaff,
      user
    });
  } catch (error) {
    next(error);
  }
}
