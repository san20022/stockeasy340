import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import pool from "../config/database.js";

const rl = readline.createInterface({ input, output });

try {
  const email = (await rl.question("Enter your registered email: "))
    .trim()
    .toLowerCase();

  const result = await pool.query(
    `UPDATE users
     SET role = 'admin', updated_at = CURRENT_TIMESTAMP
     WHERE email = $1
     RETURNING id, full_name, email, role`,
    [email]
  );

  if (result.rowCount === 0) {
    console.log("No user found with that email.");
  } else {
    console.log("Administrator account updated:", result.rows[0]);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
