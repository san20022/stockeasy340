
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  showRegister,
  register,
  showLogin,
  login,
  logout
} from "../controllers/authController.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many login attempts. Please try again in 15 minutes."
  }
});

router.get("/register", showRegister);
router.post("/register", register);
router.get("/login", showLogin);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);

export default router;
