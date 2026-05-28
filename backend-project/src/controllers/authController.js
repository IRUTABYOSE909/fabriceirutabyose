const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { cleanString, requireFields } = require("../utils/validation");

const jwtSecret = process.env.JWT_SECRET || "stockhub_development_secret_change_me";
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1d";

const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ["username", "password"]);

  const username = cleanString(req.body.username, "username", 60);
  const password = String(req.body.password || "");

  const user = await User.findByUsername(username);
  if (!user) {
    throw new AppError("Invalid username or password.", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid username or password.", 401);
  }

  const token = jwt.sign({ id: user.id, username: user.username }, jwtSecret, {
    expiresIn: jwtExpiresIn
  });

  res.json({
    success: true,
    message: "Login successful.",
    token,
    user: {
      id: user.id,
      username: user.username
    }
  });
});

module.exports = {
  login
};
