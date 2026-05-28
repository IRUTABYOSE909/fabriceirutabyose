function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error.";

  if (error.code === "ER_DUP_ENTRY") {
    statusCode = 409;
    message = "A record with the same unique value already exists.";
  }

  if (error.code === "ER_NO_REFERENCED_ROW_2") {
    statusCode = 400;
    message = "The selected product or warehouse does not exist.";
  }

  if (process.env.NODE_ENV !== "test") {
    console.error(`[${req.method} ${req.originalUrl}]`, message);
  }

  res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = errorHandler;
