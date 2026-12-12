import "dotenv/config";
import { Worker } from "bullmq";
import { pool } from "./db";
import { connection } from "./queue";
import { runJudge } from "./judge";

const worker = new Worker(
  "judge",
  async (job) => {
    const { submissionId } = job.data as { submissionId: number };
    const { rows } = await pool.query(
      "SELECT s.html, s.css, s.js, p.test_spec FROM submissions s JOIN problems p ON p.id = s.problem_id WHERE s.id = $1",
      [submissionId]
    );
    const row = rows[0];
    if (!row) return;

    await pool.query("UPDATE submissions SET status = 'RUNNING' WHERE id = $1", [submissionId]);
    try {
      const v = await runJudge({ html: row.html, css: row.css, js: row.js }, row.test_spec);
      await pool.query(
        "UPDATE submissions SET status = $1, results = $2, runtime_ms = $3 WHERE id = $4",
        [v.status, JSON.stringify(v.results), v.runtimeMs, submissionId]
      );
    } catch (e) {
      await pool.query("UPDATE submissions SET status = 'ERROR' WHERE id = $1", [submissionId]);
      throw e;
    }
  },
  { connection, concurrency: 2 }
);

worker.on("completed", (job) => console.log("Judged submission", job.data.submissionId));
worker.on("failed", (job, err) => console.error("Job failed:", job?.data, err.message));

console.log("Worker started, waiting for jobs...");
