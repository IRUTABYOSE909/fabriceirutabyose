require("dotenv").config();

const app = require("./src/app");
const { initializeDatabase } = require("./src/config/database");

const preferredPort = Number(process.env.PORT) || 5000;
const maxPortAttempts = 10;
let activeServer;

function listenWithFallback(port, attemptsLeft) {
  activeServer = app.listen(port, () => {
    console.log(`StockHub backend is running at http://localhost:${port}`);
    console.log(`API health check: http://localhost:${port}/api/health`);
  });

  activeServer.on("error", (error) => {
    if (error.code === "EADDRINUSE" && attemptsLeft > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is already in use. Trying port ${nextPort}...`);
      listenWithFallback(nextPort, attemptsLeft - 1);
      return;
    }

    console.error("Unable to start the backend server:", error.message);
    process.exit(1);
  });
}

async function startServer() {
  try {
    await initializeDatabase();
    listenWithFallback(preferredPort, maxPortAttempts);
  } catch (error) {
    console.error("Database startup failed.");
    console.error(error.message);
    console.error("Make sure XAMPP MySQL is running on localhost:3306 with user root and empty password.");
    process.exit(1);
  }
}

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error.message);
  if (activeServer) {
    activeServer.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error.message);
  process.exit(1);
});

startServer();
