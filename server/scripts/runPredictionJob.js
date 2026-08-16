import dotenv from "dotenv";
import connectDB from "../config/db.js";
import { runExpiryPredictionJob } from "../services/predictionService.js";

dotenv.config({ path: "./.env" });

async function main() {
  await connectDB();
  const result = await runExpiryPredictionJob();
  console.log(JSON.stringify(result.summary, null, 2));
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
