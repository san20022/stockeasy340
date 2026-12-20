
import bcrypt from "bcryptjs";
import { findUserByEmail, createUser } from "../models/userModel.js";

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function renderRegisterError(res, message, status = 400) {
  return res.status(status).render("auth/register", {
    error: message
  });
}

function renderLoginError(res) {
  return res.status(401).render("auth/login", {
    error: "Invalid email or password."
  });
}

export function showRegister(req, res) {
  return res.render("auth/register", {
    error: null
  });
}

export async function register(req, res, next) {
  try {
    const fullName =
      typeof req.body?.full_name === "string"
        ? req.body.full_name.trim()
        : "";

    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const password =
      typeof req.body?.password === "string"
        ? req.body.password
        : "";

    if (!fullName || !email || !password) {
      return renderRegisterError(
        res,
        "Please complete all fields."
      );
    }

    if (fullName.length < 2 || fullName.length > 100) {
      return renderRegisterError(
        res,
        "Name must be between 2 and 100 characters."
      );
    }

    if (!isValidEmail(email) || email.length > 254) {
      return renderRegisterError(
        res,
        "Please enter a valid email address."
      );
    }

    if (password.length < 8 || password.length > 128) {
      return renderRegisterError(
        res,
        "Password must be between 8 and 128 characters."
      );
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return renderRegisterError(
        res,
        "This email is already registered.",
        409
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await createUser(
      fullName,
      email,
      passwordHash
    );

    req.session.regenerate((error) => {
      if (error) {
        return next(error);
      }

      req.session.user = {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      };

      req.session.save((saveError) => {
        if (saveError) {
          return next(saveError);
        }

        return res.redirect("/dashboard");
      });
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error.message);

    if (error.code === "23505") {
      return renderRegisterError(
        res,
        "This email is already registered.",
        409
      );
    }

    return next(error);
  }
}

export function showLogin(req, res) {
  return res.render("auth/login", {
    error: null
  });
}

export async function login(req, res, next) {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const password =
      typeof req.body?.password === "string"
        ? req.body.password
        : "";

    if (
      !email ||
      !password ||
      email.length > 254 ||
      !isValidEmail(email)
    ) {
      return renderLoginError(res);
    }

    const user = await findUserByEmail(email);

    if (
      !user ||
      !(await bcrypt.compare(password, user.password_hash))
    ) {
      console.warn("LOGIN FAILED: Invalid credentials");
      return renderLoginError(res);
    }

    req.session.regenerate((error) => {
      if (error) {
        console.error("SESSION REGENERATE ERROR:", error.message);
        return next(error);
      }

      req.session.user = {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      };

      req.session.save((saveError) => {
        if (saveError) {
          console.error("SESSION SAVE ERROR:", saveError.message);
          return next(saveError);
        }

        console.log("LOGIN SUCCESS: Session saved.");
        return res.redirect("/dashboard");
      });
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error.message);
    return next(error);
  }
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("stockeasy.sid");
    return res.redirect("/login");
  });
}
