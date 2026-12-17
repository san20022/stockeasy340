
import express from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import dotenv from "dotenv";
import pool from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const PgSession = connectPgSimple(session);

// Render reverse proxy configuration
app.set("trust proxy", 1);

// EJS configuration
app.set("view engine", "ejs");
app.set("views", "./views");

// Request body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log("REQUEST RECEIVED:", req.method, req.url);
  next();
});

// Static files
app.use(express.static("public"));

// Validate session secret
if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from environment variables.");
}

// PostgreSQL session configuration
app.use(
  session({
    name: "stockeasy.sid",
    store: new PgSession({
      pool,
      tableName: "session",
      createTableIfMissing: false,
      errorLog: console.error
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    }
  })
);

// Session diagnostic logging
app.use((req, res, next) => {
  console.log("SESSION CHECK:", {
    path: req.path,
    sessionID: req.sessionID,
    authenticated: Boolean(req.session?.user),
    user: req.session?.user?.email || null
  });

  next();
});

// Home
app.get("/", (req, res) => {
  res.redirect(req.session.user ? "/dashboard" : "/login");
});

// Database health check
app.get("/health", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      status: "OK",
      database: "Connected",
      time: result.rows[0].now
    });
  } catch (error) {
    next(error);
  }
});

// Application routes
app.use(authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/products", productRoutes);
app.use("/admin", adminRoutes);
app.use("/requests", requestRoutes);

// 404 handler
app.use((req, res) => {
  console.log("PAGE NOT FOUND:", req.method, req.url);
  res.status(404).send("Page not found.");
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("APPLICATION ERROR:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).send("Something went wrong. Check application logs.");
});

// Start server
app.listen(PORT, () => {
  console.log(`StockEasy running on port ${PORT}`);
  console.log("Environment:", process.env.NODE_ENV);
  console.log("Session store: PostgreSQL");
});
