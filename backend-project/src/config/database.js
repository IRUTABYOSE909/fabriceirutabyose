require("dotenv").config();

const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  port: Number(process.env.DB_PORT) || 3306,
  connectTimeout: 10000
};

function validateDatabaseName(name) {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error("DB_NAME may contain only letters, numbers and underscores.");
  }
  return name;
}

const databaseName = validateDatabaseName(process.env.DB_NAME || "SMS");
const defaultAdmin = {
  username: "admin",
  password: "admin123"
};

let pool;

const tableStatements = [
  `CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(32) DEFAULT 'admin',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Product (
    productCode VARCHAR(50) PRIMARY KEY,
    productName VARCHAR(120) NOT NULL,
    category VARCHAR(80) NOT NULL,
    quantityInStock INT NOT NULL DEFAULT 0,
    unitPrice DECIMAL(12, 2) NOT NULL DEFAULT 0,
    supplierName VARCHAR(120) NOT NULL,
    dateReceived DATE NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS Warehouse (
    warehouseCode VARCHAR(50) PRIMARY KEY,
    warehouseName VARCHAR(120) NOT NULL,
    warehouseLocation VARCHAR(150) NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS StockTransaction (
    transactionId INT AUTO_INCREMENT PRIMARY KEY,
    productCode VARCHAR(50) NOT NULL,
    warehouseCode VARCHAR(50) NOT NULL,
    transactionDate DATE NOT NULL,
    quantityMoved INT NOT NULL,
    transactionType ENUM('IN', 'OUT') NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_transaction_product (productCode),
    INDEX idx_transaction_warehouse (warehouseCode),
    INDEX idx_transaction_date (transactionDate),
    CONSTRAINT fk_stocktransaction_product
      FOREIGN KEY (productCode) REFERENCES Product(productCode)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_stocktransaction_warehouse
      FOREIGN KEY (warehouseCode) REFERENCES Warehouse(warehouseCode)
      ON UPDATE CASCADE ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

function formatDatabaseError(error) {
  if (error.code === "ECONNREFUSED") {
    return `Cannot connect to XAMPP MySQL at ${dbConfig.host}:${dbConfig.port}. Start MySQL in XAMPP Control Panel, then run the backend again.`;
  }

  if (error.code === "ER_ACCESS_DENIED_ERROR") {
    return "MySQL access denied. Confirm XAMPP uses user 'root' with an empty password, or update backend-project/.env.";
  }

  if (error.code === "ENOTFOUND") {
    return `MySQL host '${dbConfig.host}' was not found. Check DB_HOST in backend-project/.env.`;
  }

  if (error.code === "PROTOCOL_CONNECTION_LOST" || error.code === "ER_SERVER_SHUTDOWN") {
    return "MySQL connection was lost. Confirm XAMPP MySQL is still running.";
  }

  if (error.code === "ER_CON_COUNT_ERROR") {
    return "MySQL has too many active connections. Restart XAMPP MySQL or close unused database clients.";
  }

  return `Database error${error.code ? ` (${error.code})` : ""}: ${error.message}`;
}

async function createServerConnection() {
  try {
    return await mysql.createConnection({
      ...dbConfig,
      multipleStatements: false
    });
  } catch (error) {
    throw new Error(formatDatabaseError(error));
  }
}

async function seedDefaultAdmin() {
  const [rows] = await pool.execute("SELECT id FROM Users WHERE username = ?", [defaultAdmin.username]);

  if (rows.length === 0) {
    const passwordHash = await bcrypt.hash(defaultAdmin.password, 10);
    await pool.execute("INSERT INTO Users (username, password, role) VALUES (?, ?, 'admin')", [
      defaultAdmin.username,
      passwordHash
    ]);
    console.log("Default admin user created: admin / admin123");
  }
}

async function initializeDatabase() {
  const serverConnection = await createServerConnection();

  try {
    await serverConnection.ping();
    await serverConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await serverConnection.end();
  }

  pool = mysql.createPool({
    ...dbConfig,
    database: databaseName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true,
    dateStrings: true
  });

  await pool.query("SELECT 1 AS databaseReady");

  for (const statement of tableStatements) {
    await pool.query(statement);
  }

  await seedDefaultAdmin();
  console.log(`MySQL database '${databaseName}' is ready.`);
}

async function checkDatabaseHealth() {
  if (!pool) {
    return {
      connected: false,
      database: databaseName,
      message: "Database pool is not initialized."
    };
  }

  try {
    await pool.query("SELECT 1 AS databaseReady");
    return {
      connected: true,
      database: databaseName,
      host: dbConfig.host,
      port: dbConfig.port,
      message: "Database connection is healthy."
    };
  } catch (error) {
    return {
      connected: false,
      database: databaseName,
      message: formatDatabaseError(error)
    };
  }
}

function getPool() {
  if (!pool) {
    throw new Error("Database pool has not been initialized.");
  }
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}

module.exports = {
  initializeDatabase,
  checkDatabaseHealth,
  closePool,
  formatDatabaseError,
  getPool
};
