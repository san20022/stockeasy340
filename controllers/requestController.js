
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

function getRequestStats(requests, total = requests.length) {
  return {
    total,
    submitted: requests.filter(r => r.status === "submitted").length,
    inProgress: requests.filter(r => r.status === "in_progress").length,
    completed: requests.filter(r => r.status === "completed").length,
    cancelled: requests.filter(r => r.status === "cancelled").length
  };
}

// Parse multiple products and combine duplicate product IDs.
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

  const combinedItems = new Map();

  for (let index = 0; index < productIds.length; index++) {
    const productId = Number(productIds[index]);
    const quantity = Number(quantities[index]);

    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return null;
    }

    const currentQuantity = combinedItems.get(productId) || 0;
    const totalQuantity = currentQuantity + quantity;

    if (!Number.isSafeInteger(totalQuantity)) {
      return null;
    }

    combinedItems.set(productId, totalQuantity);
  }

  return Array.from(combinedItems, ([product_id, quantity]) => ({
    product_id,
    quantity
  }));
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

// Display the new request form with an optional preselected product.
export async function showNewRequest(req, res, next) {
  try {
    const products = await getAvailableProducts();

    const requestedProductId = Number(req.query.productId);

    const selectedProductId =
      req.query.productId &&
        Number.isSafeInteger(requestedProductId) &&
        requestedProductId > 0 &&
        products.some(product =>
          Number(product.id) === requestedProductId
        )
        ? requestedProductId
        : null;

    return res.render("requests/new", {
      user: req.session.user,
      products,
      selectedProductId,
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

      const submittedProductId = Array.isArray(req.body?.product_id)
        ? req.body.product_id[0]
        : req.body?.product_id;

      return res.status(400).render("requests/new", {
        user: req.session.user,
        products,
        selectedProductId: Number(submittedProductId) || null,
        error: "Select valid products and quantities."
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

        const submittedProductId = Array.isArray(req.body?.product_id)
          ? req.body.product_id[0]
          : req.body?.product_id;

        return res.status(400).render("requests/new", {
          user: req.session.user,
          products,
          selectedProductId: Number(submittedProductId) || null,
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
        "Select valid products and quantities."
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

// Display all requests with status filtering and pagination.
export async function showAllRequests(req, res, next) {
  try {
    const requestedStatus = req.query.status || "";

    const status = ALLOWED_STATUSES.includes(requestedStatus)
      ? requestedStatus
      : "";

    const requestedPage = Number(req.query.page);

    const page =
      Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const [result, employees] = await Promise.all([
      getAllRequests({ status, page }),
      getEmployees()
    ]);

    const requests = result.requests;

    return res.render("requests/admin", {
      requests,
      employees,
      user: req.session.user,
      stats: getRequestStats(requests, result.total),
      selectedStatus: status,
      currentPage: result.page,
      totalPages: result.totalPages,
      totalRequests: result.total,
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
