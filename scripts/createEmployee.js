import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import pool from "../config/database.js";

const rl = readline.createInterface({ input, output });

try {
  const fullName = (await rl.question("Employee full name: ")).trim();
  const email = (await rl.question("Employee email: ")).trim().toLowerCase();
  const password = await rl.question("Employee password (minimum 8 characters): ");

  if (!fullName || !email.includes("@") || password.length < 8) {
    throw new Error("Invalid employee information.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'employee')
     RETURNING id, full_name, email, role`,
    [fullName, email, passwordHash]
  );

  console.log("Employee created:", result.rows[0]);
} catch (error) {
  console.error("Employee creation failed:", error.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
