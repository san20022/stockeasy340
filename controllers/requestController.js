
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
  cancelCustomerRequest,
  deleteCustomerRequest
} from "../models/requestModel.js";

const ALLOWED_STATUSES = [
  "submitted",
  "in_progress",
  "completed",
  "cancelled"
];

function getRequestStats(requests) {
  return {
    total: requests.length,
    submitted: requests.filter(r => r.status === "submitted").length,
    inProgress: requests.filter(r => r.status === "in_progress").length,
    completed: requests.filter(r => r.status === "completed").length,
    cancelled: requests.filter(r => r.status === "cancelled").length
  };
}

function parseRequestItems(body) {
  const productIds = Array.isArray(body?.product_id)
    ? body.product_id
    : [body?.product_id];

  const quantities = Array.isArray(body?.quantity)
    ? body.quantity
    : [body?.quantity];

  if (
    productIds.length === 0 ||
    productIds.length !== quantities.length ||
    productIds.some(id => id === undefined || id === "") ||
    quantities.some(quantity => quantity === undefined || quantity === "")
  ) {
    return null;
  }

  const items = productIds.map((id, index) => ({
    product_id: Number(id),
    quantity: Number(quantities[index])
  }));

  const valid = items.every(item =>
    Number.isSafeInteger(item.product_id) &&
    item.product_id > 0 &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0
  );

  const uniqueProducts = new Set(
    items.map(item => item.product_id)
  );

  return valid && uniqueProducts.size === items.length
    ? items
    : null;
}

function validRequestId(id) {
  const requestId = Number(id);
  return Number.isSafeInteger(requestId) && requestId > 0;
}

function errorMessage(error, fallback) {
  return typeof error?.message === "string" && error.message.trim()
    ? error.message
    : fallback;
}

export async function showNewRequest(req, res, next) {
  try {
    const products = await getAvailableProducts();

    return res.render("requests/new", {
      user: req.session.user,
      products,
      error: null
    });
  } catch (error) {
    return next(error);
  }
}

export async function submitRequest(req, res, next) {
  try {
    const items = parseRequestItems(req.body);

    if (!items) {
      const products = await getAvailableProducts();

      return res.status(400).render("requests/new", {
        user: req.session.user,
        products,
        error: "Select valid products and quantities. Each product can only be selected once."
      });
    }

    await createRequest(
      req.session.user.id,
      items,
      req.body?.notes
    );

    return res.redirect("/requests");
  } catch (error) {
    if (
      error.message?.toLowerCase().includes("inventory") ||
      error.message?.toLowerCase().includes("product")
    ) {
      try {
        const products = await getAvailableProducts();

        return res.status(400).render("requests/new", {
          user: req.session.user,
          products,
          error: error.message
        });
      } catch (renderError) {
        return next(renderError);
      }
    }

    return next(error);
  }
}

export async function showCustomerRequests(req, res, next) {
  try {
    const requests = await getCustomerRequests(req.session.user.id);

    return res.render("requests/index", {
      requests,
      user: req.session.user,
      stats: getRequestStats(requests)
    });
  } catch (error) {
    return next(error);
  }
}

export async function showEditRequest(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const request = await getRequestForEdit(
      req.params.id,
      req.session.user.id
    );

    if (!request) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    if (request.status !== "submitted") {
      return res.status(403).send(
        "Only submitted requests can be edited."
      );
    }

    const products = await getAvailableProducts();

    return res.render("requests/edit", {
      user: req.session.user,
      request,
      products,
      error: null
    });
  } catch (error) {
    return next(error);
  }
}

export async function editCustomerRequest(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const items = parseRequestItems(req.body);

    if (!items) {
      return res.status(400).send(
        "Select valid products and quantities. Each product can only be selected once."
      );
    }

    await updateCustomerRequest(
      req.params.id,
      req.session.user.id,
      items,
      req.body?.notes
    );

    return res.redirect("/requests");
  } catch (error) {
    if (error.message?.toLowerCase().includes("not found")) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    if (
      error.message?.toLowerCase().includes("submitted") ||
      error.message?.toLowerCase().includes("inventory") ||
      error.message?.toLowerCase().includes("required") ||
      error.message?.toLowerCase().includes("product")
    ) {
      return res.status(400).send(error.message);
    }

    return next(error);
  }
}

export async function cancelCustomerRequestAction(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    await cancelCustomerRequest(
      req.params.id,
      req.session.user.id
    );

    return res.redirect("/requests");
  } catch (error) {
    if (error.message?.toLowerCase().includes("not found")) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    if (error.message?.toLowerCase().includes("cancelled")) {
      return res.status(400).send(error.message);
    }

    return next(error);
  }
}

// Permanently delete a customer's own eligible request.
export async function deleteCustomerRequestAction(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    await deleteCustomerRequest(
      req.params.id,
      req.session.user.id
    );

    return res.redirect("/requests");
  } catch (error) {
    if (error.message?.toLowerCase().includes("not found")) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    if (
      error.message?.toLowerCase().includes("submitted") ||
      error.message?.toLowerCase().includes("cancelled") ||
      error.message?.toLowerCase().includes("cannot delete")
    ) {
      return res.status(400).send(error.message);
    }

    return next(error);
  }
}

export async function showAllRequests(req, res, next) {
  try {
    const requests = await getAllRequests();
    const employees = await getEmployees();

    return res.render("requests/admin", {
      requests,
      employees,
      user: req.session.user,
      stats: getRequestStats(requests),
      error: req.query.error || null
    });
  } catch (error) {
    return next(error);
  }
}

export async function assignRequestToEmployee(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.redirect(
        "/requests/manage?error=" +
        encodeURIComponent("Invalid request.")
      );
    }

    const employeeId = Number(req.body?.employee_id);

    if (!Number.isSafeInteger(employeeId) || employeeId <= 0) {
      return res.redirect(
        "/requests/manage?error=" +
        encodeURIComponent("Select a valid employee.")
      );
    }

    await assignRequest(
      req.params.id,
      employeeId,
      req.session.user.id
    );

    return res.redirect("/requests/manage");
  } catch (error) {
    console.error("REQUEST ASSIGNMENT ERROR:", error.message);

    return res.redirect(
      "/requests/manage?error=" +
      encodeURIComponent(
        errorMessage(error, "Unable to assign this request.")
      )
    );
  }
}

export async function changeRequestStatus(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.redirect(
        "/requests/manage?error=" +
        encodeURIComponent("Invalid request.")
      );
    }

    const status = req.body?.status;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.redirect(
        "/requests/manage?error=" +
        encodeURIComponent("Invalid request status.")
      );
    }

    await updateRequestStatus(
      req.params.id,
      status,
      req.session.user.id
    );

    return res.redirect("/requests/manage");
  } catch (error) {
    console.error("REQUEST STATUS UPDATE ERROR:", error.message);

    return res.redirect(
      "/requests/manage?error=" +
      encodeURIComponent(
        errorMessage(error, "Unable to update request status.")
      )
    );
  }
}

export async function showRequestHistory(req, res, next) {
  try {
    if (!validRequestId(req.params.id)) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const request = await getRequestById(req.params.id);

    if (!request) {
      return res.status(404).render("errors/404", {
        user: req.session.user
      });
    }

    const user = req.session.user;
    const isStaff = ["admin", "employee"].includes(user.role);
    const isOwner =
      Number(request.customer_id) === Number(user.id);

    if (!isStaff && !isOwner) {
      return res.status(403).send("Access denied.");
    }

    const history = await getRequestHistory(req.params.id);

    return res.render("requests/history", {
      history,
      requestId: req.params.id,
      isStaff,
      user
    });
  } catch (error) {
    return next(error);
  }
}
