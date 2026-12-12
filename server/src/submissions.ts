import { Router } from "express";
import { pool } from "./db";
import { requireAuth } from "./auth";
import { judgeQueue } from "./queue";

const router = Router();

router.post("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId as number;
  const { slug, html = "", css = "", js = "" } = req.body ?? {};

  if (typeof slug !== "string" || [html, css, js].some((x) => typeof x !== "string")) {
    return res.status(400).json({ error: "slug, html, css and js must be text" });
  }
  if (html.length + css.length + js.length > 50000) {
    return res.status(413).json({ error: "Code is too large (max 50,000 characters)" });
  }

  const busy = await pool.query(
    "SELECT count(*)::int AS n FROM submissions WHERE user_id = $1 AND status IN ('PENDING','RUNNING') AND created_at > now() - interval '2 minutes'",
    [userId]
  );
  if (busy.rows[0].n >= 2) {
    return res.status(429).json({ error: "Too many submissions waiting. Please wait for them to finish." });
  }

  const found = await pool.query("SELECT id FROM problems WHERE slug = $1", [slug]);
  const problem = found.rows[0];
  if (!problem) return res.status(404).json({ error: "Problem not found" });

  const saved = await pool.query(
    "INSERT INTO submissions (user_id, problem_id, html, css, js, status) VALUES ($1,$2,$3,$4,$5,'PENDING') RETURNING id",
    [userId, problem.id, html, css, js]
  );
  const id = saved.rows[0].id as number;

  try {
    await judgeQueue.add("judge", { submissionId: id });
  } catch (e) {
    console.error(e);
    await pool.query("UPDATE submissions SET status = 'ERROR' WHERE id = $1", [id]);
    return res.status(503).json({ error: "The judge queue is unavailable. Try again shortly." });
  }

  res.status(202).json({ id, status: "PENDING" });
});

router.get("/mine/:slug", requireAuth, async (req, res) => {
  const userId = (req as any).userId as number;
  const { rows } = await pool.query(
    "SELECT s.id, s.status, s.runtime_ms, s.created_at FROM submissions s JOIN problems p ON p.id = s.problem_id WHERE s.user_id = $1 AND p.slug = $2 ORDER BY s.id DESC LIMIT 10",
    [userId, req.params.slug]
  );
  res.json(rows);
});

router.get("/:id", requireAuth, async (req, res) => {
  const userId = (req as any).userId as number;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Bad id" });
  const { rows } = await pool.query(
    "SELECT id, status, results, runtime_ms FROM submissions WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  if (!rows[0]) return res.status(404).json({ error: "Submission not found" });
  const r = rows[0];
  res.json({ id: r.id, status: r.status, results: r.results, runtimeMs: r.runtime_ms });
});

export default router;
