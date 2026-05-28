require("dotenv").config();

const required = ["DB_HOST", "DB_USER", "DB_PORT", "DB_NAME", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing required environment values: ${missing.join(", ")}`);
  process.exit(1);
}

console.log("Backend environment configuration is present.");
