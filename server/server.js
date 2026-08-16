import http from "http";
import { writeFileSync, unlinkSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import productsRouter from "./routes/products.js";
import authRouter from "./routes/auth.js";
import analyticsRouter from "./routes/analytics.js";
import userStateRouter from "./routes/userState.js";
import ordersRouter from "./routes/orders.js";
import predictionsRouter from "./routes/predictions.js";
import chatbotRouter from "./routes/chatbot.js";
import businessRouter from "./routes/business.js";
import Product from "./models/Product.js";
import {
  ensureDefaultCampaigns,
  rebuildAllInventoryForecasts,
} from "./services/aiEngine.js";
import {
  ensureInventoryBatches,
  ensureProductSkus,
} from "./services/predictionService.js";
import {
  runPredictionOnStartup,
  startPredictionScheduler,
} from "./jobs/predictionScheduler.js";

dotenv.config({ path: "./.env" });

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT_FILE = join(__dirname, ".dev-api-port");
const CLIENT_DIST = join(__dirname, "..", "dist");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/products", productsRouter);
app.use("/api/auth", authRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/user/state", userStateRouter);
app.use("/api/orders", ordersRouter);
app.use("/api", predictionsRouter);
app.use("/api/chatbot", chatbotRouter);
app.use("/api/business", businessRouter);

if (existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    res.sendFile(join(CLIENT_DIST, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send({ message: "SmartMart backend is running" });
  });
}

function tryListen(appInstance, port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(appInstance);
    server.once("error", (err) => {
      server.close(() => reject(err));
    });
    server.listen(port, () => {
      resolve(server);
    });
  });
}

async function listenWithFallback(appInstance) {
  if (existsSync(PORT_FILE)) {
    try {
      unlinkSync(PORT_FILE);
    } catch {
      /* ignore */
    }
  }

  const explicitPort = process.env.PORT;
  const startPort = parseInt(explicitPort || "5000", 10);
  if (Number.isNaN(startPort)) {
    console.error("PORT must be a number.");
    process.exit(1);
  }

  const strictPort =
    process.env.PORT_STRICT === "1" ||
    process.env.PORT_STRICT === "true" ||
    process.env.NODE_ENV === "production";

  if (strictPort) {
    if (!explicitPort) {
      console.error(
        "NODE_ENV=production (or PORT_STRICT) requires PORT to be set in the environment."
      );
      process.exit(1);
    }
    try {
      const server = await tryListen(appInstance, startPort);
      writeFileSync(PORT_FILE, String(startPort), "utf8");
      console.log(`Server running on http://localhost:${startPort}`);
      return server;
    } catch (e) {
      if (e.code === "EADDRINUSE") {
        console.error(
          `Port ${startPort} is already in use (strict binding). Stop the other process or change PORT.`
        );
      } else {
        console.error("Server failed to start:", e);
      }
      process.exit(1);
    }
  }

  const maxAttempts = 35;
  let lastErr;
  for (let i = 0; i < maxAttempts; i++) {
    const p = startPort + i;
    if (p > 65535) break;
    try {
      const server = await tryListen(appInstance, p);
      writeFileSync(PORT_FILE, String(p), "utf8");
      if (p !== startPort) {
        console.warn(
          `Preferred port ${startPort} was busy; using ${p}. Set PORT=${p} in server/.env to pin it, or free port ${startPort}.`
        );
      }
      console.log(`Server running on http://localhost:${p}`);
      return server;
    } catch (e) {
      lastErr = e;
      if (e.code !== "EADDRINUSE") {
        console.error("Server failed to start:", e);
        process.exit(1);
      }
    }
  }
  console.error(
    `No free port in range ${startPort}–${startPort + maxAttempts - 1}. Free a port or set PORT_STRICT=0 and a different PORT in server/.env.`
  );
  if (lastErr) console.error(lastErr.message);
  process.exit(1);
}

const start = async () => {
  const server = await listenWithFallback(app);

  server.on("error", (error) => {
    console.error("Server error:", error);
  });

  try {
    await connectDB();
    await Product.updateMany({ stock: { $exists: false } }, { $set: { stock: 100 } });
    await ensureDefaultCampaigns();
    await ensureProductSkus();
    await ensureInventoryBatches();
    await rebuildAllInventoryForecasts();
    await runPredictionOnStartup();
    startPredictionScheduler();
  } catch (e) {
    console.error("Startup data prep failed (API may return errors until DB is available):", e.message);
  }
};

start();
