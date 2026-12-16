import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  showCategories,
  addCategory,
  removeCategory
} from "../controllers/categoryController.js";
import {
  showUsers,
  updateUserRole,
  deleteUser
} from "../controllers/adminController.js";

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

router.get("/categories", showCategories);
router.post("/categories", addCategory);
router.post("/categories/:id/delete", removeCategory);

router.get("/users", showUsers);
router.post("/users/:id/role", updateUserRole);
router.post("/users/:id/delete", deleteUser);

export default router;
