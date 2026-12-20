
import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";

import {
  showCategories,
  addCategory,
  editCategory,
  removeCategory
} from "../controllers/categoryController.js";

import {
  showUsers,
  updateUserRole,
  deleteUser
} from "../controllers/adminController.js";

const router = express.Router();

// All admin routes require authentication and administrator access.
router.use(requireAuth, requireRole("admin"));

// Category management
router.get("/categories", showCategories);
router.post("/categories", addCategory);
router.post("/categories/:id/edit", editCategory);
router.post("/categories/:id/delete", removeCategory);

// User management
router.get("/users", showUsers);
router.post("/users/:id/role", updateUserRole);
router.post("/users/:id/delete", deleteUser);

export default router;
