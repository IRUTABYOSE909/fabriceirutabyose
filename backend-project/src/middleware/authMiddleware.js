const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

const jwtSecret = process.env.JWT_SECRET || "stockhub_development_secret_change_me";

function protect(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) {
    return next(new AppError("Authentication token is required.", 401));
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    return next();
  } catch (error) {
    return next(new AppError("Invalid or expired authentication token.", 401));
  }
}

module.exports = { protect };
