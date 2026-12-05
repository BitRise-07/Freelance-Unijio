import "dotenv/config";
import { createServer } from "node:http";
import { loadConfig } from "./src/config/env.js";

const databaseRetryDelayMs = 5_000;
const startupResponse = JSON.stringify({
  message: "The API is starting. Please try again in a moment.",
});
const config = loadConfig();
let applicationHandler;
let emailTimer;
let shuttingDown = false;

const server = createServer((request, response) => {
  if (applicationHandler) return applicationHandler(request, response);
  response.writeHead(503, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(startupResponse);
});

server.once("error", (error) => {
  console.error(`Could not listen on port ${config.port}: ${error.message}`);
  process.exit(1);
});

server.listen(config.port, () => {
  console.log(` Server bis started on port ${config.port}.`);
});

const shutdown = (signal) => {
  shuttingDown = true;
  console.log(`Received ${signal}; closing the Unijio API.`);
  if (emailTimer) clearInterval(emailTimer);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

async function connectDatabaseWithRetry(uri, isShuttingDown, connectDatabase) {
  while (!isShuttingDown()) {
    try {
      await connectDatabase(uri);
      return true;
    } catch (error) {
      console.error(
        "MongoDB is unavailable. The API will return 503 responses and retry the connection in five seconds.",
        error,
      );
      await new Promise((resolve) => setTimeout(resolve, databaseRetryDelayMs));
    }
  }
  return false;
}

async function startServer() {
  const [appModule, databaseModule, notificationModule] = await Promise.all([
    import("./src/app.js"),
    import("./src/config/database.js"),
    import("./src/notifications.js"),
  ]);
  applicationHandler = appModule.default;
  if (shuttingDown) return;

  const databaseReady = await connectDatabaseWithRetry(
    config.mongoUri,
    () => shuttingDown,
    databaseModule.connectDatabase,
  );
  if (!databaseReady) return;

  notificationModule.schedulePendingEmails();
  emailTimer = setInterval(notificationModule.schedulePendingEmails, 60_000);
}

startServer().catch((error) => {
  console.error("Could not start Unijio API:", error);
  process.exit(1);
});
