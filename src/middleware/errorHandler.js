/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  // Prefer explicit status codes when thrown by our code.
  const status = typeof err?.status === "number" ? err.status : 500;
  const code = err?.code || "INTERNAL_ERROR";

  // eslint-disable-next-line no-console
  console.error("API error:", {
    status,
    code,
    message: err?.message,
  });

  res.status(status).json({
    error: code,
    message: err?.message || "Unexpected error",
  });
}

module.exports = { errorHandler };

