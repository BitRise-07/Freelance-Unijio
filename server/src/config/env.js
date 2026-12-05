export function loadConfig() {
  const { MONGODB_URI, JWT_SECRET } = process.env;
  if (!MONGODB_URI)
    throw new Error("Set MONGODB_URI in server/.env before starting the API.");
  if (!JWT_SECRET || JWT_SECRET.length < 32)
    throw new Error(
      "Set JWT_SECRET to a random value with at least 32 characters in server/.env.",
    );

  const sameSite = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();
  if (!["lax", "strict", "none"].includes(sameSite))
    throw new Error("COOKIE_SAME_SITE must be lax, strict or none.");

  if (process.env.NODE_ENV === "production") {
    for (const key of ["WEB_ORIGIN", "PUBLIC_URL"]) {
      try {
        new URL(process.env[key] || "");
      } catch {
        throw new Error(`Set ${key} to the public website URL in server/.env.`);
      }
    }
  }

  const port = Number(process.env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535)
    throw new Error("PORT must be a valid TCP port between 1 and 65535.");

  return { mongoUri: MONGODB_URI, port };
}
