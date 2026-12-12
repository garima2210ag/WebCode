import "dotenv/config";
import { Queue } from "bullmq";

const u = new URL(process.env.REDIS_URL || "redis://localhost:6379");
export const connection = { host: u.hostname, port: Number(u.port || 6379) };

export const judgeQueue = new Queue("judge", {
  connection,
  defaultJobOptions: { removeOnComplete: 100, removeOnFail: 100, attempts: 1 },
});
