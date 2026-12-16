import bcrypt from "bcryptjs";
import { findUserByEmail, createUser } from "../models/userModel.js";

export function showRegister(req, res) {
  res.render("auth/register", { error: null });
}

export async function register(req, res, next) {
  try {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password || password.length < 8) {
      return res.status(400).render("auth/register", {
        error: "Complete all fields. Password must have at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await findUserByEmail(normalizedEmail)) {
      return res.status(409).render("auth/register", {
        error: "This email is already registered."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser(
      full_name.trim(),
      normalizedEmail,
      passwordHash
    );

    req.session.user = user;
    res.redirect("/products");
  } catch (error) {
    next(error);
  }
}

export function showLogin(req, res) {
  res.render("auth/login", { error: null });
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email?.trim().toLowerCase());

    if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
      return res.status(401).render("auth/login", {
        error: "Invalid email or password."
      });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      };

      res.redirect("/products");
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
}
