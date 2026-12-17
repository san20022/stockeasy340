import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { showDashboard } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/", requireAuth, showDashboard);

export default router;
