import { readFileSync } from "node:fs";
import { pool } from "./db";

async function main() {
  console.log("1. Starting migration...");
  const sql = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
  console.log("2. Read schema.sql, length:", sql.length);
  console.log("3. Connecting to database...");
  await pool.query(sql);
  console.log("Schema ready");
  await pool.end();
}

main().catch((err) => {
  console.error("MIGRATION FAILED:", err);
  process.exit(1);
});
