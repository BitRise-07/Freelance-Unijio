import "dotenv/config";
import app from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";
import { loadConfig } from "./src/config/env.js";
import { processPendingEmails } from "./src/notifications.js";

async function startServer() {
  const config = loadConfig();
  const server = app.listen(config.port, () =>
    console.log(`Unijio API listening on port ${config.port}.`),
  );
  await connectDatabase(config.mongoUri);
  const emailTimer = setInterval(() => {
    void processPendingEmails();
  }, 60_000);
  void processPendingEmails();

  const shutdown = (signal) => {
    console.log(`Received ${signal}; closing the Unijio API.`);
    clearInterval(emailTimer);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Could not start Unijio API:", error);
  process.exit(1);
});
