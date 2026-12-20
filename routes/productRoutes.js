
import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";

import {
  showProducts,
  showProductDetail,
  showNewProduct,
  addProduct,
  showEditProduct,
  editProduct,
  removeProduct
} from "../controllers/productController.js";

const router = express.Router();

router.get("/", requireAuth, showProducts);

router.get(
  "/new",
  requireAuth,
  requireRole("admin", "employee"),
  showNewProduct
);

router.post(
  "/",
  requireAuth,
  requireRole("admin", "employee"),
  addProduct
);

// Product detail page — keep after /new
router.get("/:id", requireAuth, showProductDetail);

router.get(
  "/:id/edit",
  requireAuth,
  requireRole("admin", "employee"),
  showEditProduct
);

router.post(
  "/:id/edit",
  requireAuth,
  requireRole("admin", "employee"),
  editProduct
);

router.post(
  "/:id/delete",
  requireAuth,
  requireRole("admin", "employee"),
  removeProduct
);

export default router;
