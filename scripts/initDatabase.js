import fs from "node:fs/promises";
import pool from "../config/database.js";

try {
  const schema = await fs.readFile(
    new URL("../database/schema.sql", import.meta.url),
    "utf8"
  );

  await pool.query(schema);

  console.log("Database tables created successfully.");
} catch (error) {
  console.error("Database initialization failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
