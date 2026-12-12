import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./auth";
import problemsRouter from "./problems";
import submissionsRouter from "./submissions";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api/problems", problemsRouter);
app.use("/api/submissions", submissionsRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log("Server running on http://localhost:" + port));
