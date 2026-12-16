import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";

import {
  showNewRequest,
  submitRequest,
  showCustomerRequests,
  showAllRequests,
  changeRequestStatus,
  showRequestHistory,
  assignRequestToEmployee
} from "../controllers/requestController.js";

const router = express.Router();

// Customer requests
router.get("/new", requireAuth, requireRole("customer"), showNewRequest);
router.post("/", requireAuth, requireRole("customer"), submitRequest);
router.get("/", requireAuth, showCustomerRequests);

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
