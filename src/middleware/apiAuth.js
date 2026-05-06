function apiAuth(req, res, next) {
  const token = process.env.API_AUTH_TOKEN;
  if (!token) return next(); // Upstream is open; no auth required.

  const header = req.get("authorization") || req.get("Authorization") || "";
  const apiKey = req.get("x-api-key") || "";

  const hasBearer = header.startsWith("Bearer ") && header.slice("Bearer ".length) === token;
  const hasKey = apiKey === token;

  if (!hasBearer && !hasKey) {
    return res.status(401).json({
      error: "UNAUTHORIZED",
      message: "Missing or invalid API authorization token",
    });
  }

  return next();
}

module.exports = { apiAuth };

