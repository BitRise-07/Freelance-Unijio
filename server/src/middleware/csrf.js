const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
const csrfExemptPaths = new Set(["/api/auth/login", "/api/enquiries"]);

export function csrfProtection(req, res, next) {
  if (safeMethods.has(req.method) || csrfExemptPaths.has(req.path))
    return next();
  const csrf = req.cookies?.unijio_csrf;
  if (!csrf || req.get("x-csrf-token") !== csrf) {
    return res
      .status(403)
      .json({ message: "Session verification failed. Refresh and try again." });
  }
  next();
}
