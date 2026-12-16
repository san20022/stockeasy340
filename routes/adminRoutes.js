import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  showCategories,
  addCategory,
  removeCategory
} from "../controllers/categoryController.js";

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

router.get("/categories", showCategories);
router.post("/categories", addCategory);
router.post("/categories/:id/delete", removeCategory);

export default router;
