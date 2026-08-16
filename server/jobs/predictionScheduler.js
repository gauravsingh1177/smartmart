import { runExpiryPredictionJob } from "../services/predictionService.js";

let activeTimer = null;

function msUntilNextRun() {
  const now = new Date();
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  next.setHours(1, 15, 0, 0);
  return next.getTime() - now.getTime();
}

async function executeAndSchedule() {
  try {
    const result = await runExpiryPredictionJob();
    console.log(
      `[Scheduler] Expiry prediction job complete: ${result.summary.total_batches} batches analysed`
    );
  } catch (error) {
    console.error("[Scheduler] Expiry prediction job failed:", error.message);
  } finally {
    activeTimer = setTimeout(executeAndSchedule, msUntilNextRun());
  }
}

export function startPredictionScheduler() {
  if (activeTimer) return;
  activeTimer = setTimeout(executeAndSchedule, msUntilNextRun());
  console.log("[Scheduler] Daily expiry prediction scheduler ready");
}

export async function runPredictionOnStartup() {
  try {
    const result = await runExpiryPredictionJob();
    console.log(
      `[Startup] Expiry predictions refreshed for ${result.summary.total_batches} batches`
    );
  } catch (error) {
    console.error("[Startup] Expiry prediction warmup failed:", error.message);
  }
}
