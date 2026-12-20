
import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";

import {
  showNewRequest,
  submitRequest,
  showCustomerRequests,
  showAllRequests,
  changeRequestStatus,
  showRequestHistory,
  assignRequestToEmployee,
  showEditRequest,
  editCustomerRequest,
  cancelCustomerRequestAction,
  deleteCustomerRequestAction
} from "../controllers/requestController.js";

const router = express.Router();

// Customer requests
router.get("/new", requireAuth, requireRole("customer"), showNewRequest);
router.post("/", requireAuth, requireRole("customer"), submitRequest);
router.get("/", requireAuth, showCustomerRequests);

// Customer request editing
router.get(
  "/:id/edit",
  requireAuth,
  requireRole("customer"),
  showEditRequest
);

router.post(
  "/:id/edit",
  requireAuth,
  requireRole("customer"),
  editCustomerRequest
);

// Customer request cancellation and deletion
router.post(
  "/:id/cancel",
  requireAuth,
  requireRole("customer"),
  cancelCustomerRequestAction
);

router.post(
  "/:id/delete",
  requireAuth,
  requireRole("customer"),
  deleteCustomerRequestAction
);

// Admin and employee management
router.get(
  "/manage",
  requireAuth,
  requireRole("admin", "employee"),
  showAllRequests
);

router.post(
  "/:id/assign",
  requireAuth,
  requireRole("admin"),
  assignRequestToEmployee
);

router.post(
  "/:id/status",
  requireAuth,
  requireRole("admin", "employee"),
  changeRequestStatus
);

router.get(
  "/:id/history",
  requireAuth,
  showRequestHistory
);

export default router;
