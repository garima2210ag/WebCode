import { Router } from "express";
import { pool } from "./db";
import { requireAuth } from "./auth";
import { runJudge } from "./judge";

const router = Router();
const running = new Set<number>();

router.post("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId as number;
  const { slug, html = "", css = "", js = "" } = req.body ?? {};

  if (typeof slug !== "string" || [html, css, js].some((x) => typeof x !== "string")) {
    return res.status(400).json({ error: "slug, html, css and js must be text" });
  }
  if (html.length + css.length + js.length > 50000) {
    return res.status(413).json({ error: "Code is too large (max 50,000 characters)" });
  }
  if (running.has(userId)) {
    return res.status(429).json({ error: "Wait for your previous submission to finish" });
  }

  const found = await pool.query("SELECT id, test_spec FROM problems WHERE slug = $1", [slug]);
  const problem = found.rows[0];
  if (!problem) return res.status(404).json({ error: "Problem not found" });

  running.add(userId);
  try {
    const verdict = await runJudge({ html, css, js }, problem.test_spec);
    const saved = await pool.query(
      "INSERT INTO submissions (user_id, problem_id, html, css, js, status, results, runtime_ms) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, created_at",
      [userId, problem.id, html, css, js, verdict.status, JSON.stringify(verdict.results), verdict.runtimeMs]
    );
    res.status(201).json({ id: saved.rows[0].id, createdAt: saved.rows[0].created_at, ...verdict });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "The judge failed. Try again." });
  } finally {
    running.delete(userId);
  }
});

router.get("/mine/:slug", requireAuth, async (req, res) => {
  const userId = (req as any).userId as number;
  const { rows } = await pool.query(
    "SELECT s.id, s.status, s.runtime_ms, s.created_at FROM submissions s JOIN problems p ON p.id = s.problem_id WHERE s.user_id = $1 AND p.slug = $2 ORDER BY s.id DESC LIMIT 10",
    [userId, req.params.slug]
  );
  res.json(rows);
});

export default router;
