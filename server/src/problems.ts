import { Router } from "express";
import { pool } from "./db";

const router = Router();

router.get("/", async (_req, res) => {
  const { rows } = await pool.query(
    "SELECT id, slug, title, difficulty, type FROM problems ORDER BY id"
  );
  res.json(rows);
});

router.get("/:slug", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM problems WHERE slug = $1", [
    req.params.slug,
  ]);
  if (!rows[0]) return res.status(404).json({ error: "Problem not found" });
  res.json(rows[0]);
});

export default router;
