const { getPool } = require("../config/database");
const Transaction = require("../models/TransactionModel");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const {
  requireFields,
  cleanString,
  toPositiveInteger,
  toDateString,
  normalizeTransactionType
} = require("../utils/validation");

function validateTransactionPayload(payload) {
  requireFields(payload, [
    "productCode",
    "warehouseCode",
    "transactionDate",
    "quantityMoved",
    "transactionType"
  ]);

  return {
    productCode: cleanString(payload.productCode, "productCode", 50),
    warehouseCode: cleanString(payload.warehouseCode, "warehouseCode", 50),
    transactionDate: toDateString(payload.transactionDate, "transactionDate"),
    quantityMoved: toPositiveInteger(payload.quantityMoved, "quantityMoved"),
    transactionType: normalizeTransactionType(payload.transactionType)
  };
}

async function lockProduct(connection, productCode) {
  const [rows] = await connection.execute("SELECT * FROM Product WHERE productCode = ? FOR UPDATE", [productCode]);
  if (rows.length === 0) {
    throw new AppError("Selected product does not exist.", 404);
  }
  return rows[0];
}

async function ensureWarehouseExists(connection, warehouseCode) {
  const [rows] = await connection.execute("SELECT warehouseCode FROM Warehouse WHERE warehouseCode = ?", [warehouseCode]);
  if (rows.length === 0) {
    throw new AppError("Selected warehouse does not exist.", 404);
  }
}

function applyMovement(currentStock, transactionType, quantityMoved) {
  const nextStock =
    transactionType === "IN" ? Number(currentStock) + quantityMoved : Number(currentStock) - quantityMoved;

  if (nextStock < 0) {
    throw new AppError("Insufficient stock for this OUT transaction.", 400);
  }

  return nextStock;
}

function reverseMovement(currentStock, transactionType, quantityMoved) {
  const nextStock =
    transactionType === "IN" ? Number(currentStock) - quantityMoved : Number(currentStock) + quantityMoved;

  if (nextStock < 0) {
    throw new AppError("This transaction cannot be changed because it would make stock negative.", 400);
  }

  return nextStock;
}

async function setProductStock(connection, productCode, quantityInStock) {
  await connection.execute("UPDATE Product SET quantityInStock = ? WHERE productCode = ?", [
    quantityInStock,
    productCode
  ]);
}

const addTransaction = asyncHandler(async (req, res) => {
  const payload = validateTransactionPayload(req.body);
  const connection = await getPool().getConnection();

  try {
    await connection.beginTransaction();

    const product = await lockProduct(connection, payload.productCode);
    await ensureWarehouseExists(connection, payload.warehouseCode);

    const nextStock = applyMovement(product.quantityInStock, payload.transactionType, payload.quantityMoved);

    const [result] = await connection.execute(
      `INSERT INTO StockTransaction
        (productCode, warehouseCode, transactionDate, quantityMoved, transactionType)
       VALUES (?, ?, ?, ?, ?)`,
      [
        payload.productCode,
        payload.warehouseCode,
        payload.transactionDate,
        payload.quantityMoved,
        payload.transactionType
      ]
    );

    await setProductStock(connection, payload.productCode, nextStock);
    await connection.commit();

    const transaction = await Transaction.findById(result.insertId);
    res.status(201).json({
      success: true,
      message: "Transaction added successfully.",
      data: transaction
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

const updateTransaction = asyncHandler(async (req, res) => {
  const transactionId = toPositiveInteger(req.params.id, "transactionId");
  const payload = validateTransactionPayload(req.body);
  const connection = await getPool().getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute(
      "SELECT * FROM StockTransaction WHERE transactionId = ? FOR UPDATE",
      [transactionId]
    );

    if (existingRows.length === 0) {
      throw new AppError("Transaction not found.", 404);
    }

    const existing = existingRows[0];
    await ensureWarehouseExists(connection, payload.warehouseCode);

    const oldProduct = await lockProduct(connection, existing.productCode);
    const stockAfterReverse = reverseMovement(
      oldProduct.quantityInStock,
      existing.transactionType,
      Number(existing.quantityMoved)
    );

    if (existing.productCode === payload.productCode) {
      const finalStock = applyMovement(stockAfterReverse, payload.transactionType, payload.quantityMoved);
      await setProductStock(connection, payload.productCode, finalStock);
    } else {
      await setProductStock(connection, existing.productCode, stockAfterReverse);
      const newProduct = await lockProduct(connection, payload.productCode);
      const finalStock = applyMovement(newProduct.quantityInStock, payload.transactionType, payload.quantityMoved);
      await setProductStock(connection, payload.productCode, finalStock);
    }

    await connection.execute(
      `UPDATE StockTransaction
       SET productCode = ?, warehouseCode = ?, transactionDate = ?, quantityMoved = ?, transactionType = ?
       WHERE transactionId = ?`,
      [
        payload.productCode,
        payload.warehouseCode,
        payload.transactionDate,
        payload.quantityMoved,
        payload.transactionType,
        transactionId
      ]
    );

    await connection.commit();

    const transaction = await Transaction.findById(transactionId);
    res.json({
      success: true,
      message: "Transaction updated successfully.",
      data: transaction
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const transactionId = toPositiveInteger(req.params.id, "transactionId");
  const connection = await getPool().getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute(
      "SELECT * FROM StockTransaction WHERE transactionId = ? FOR UPDATE",
      [transactionId]
    );

    if (existingRows.length === 0) {
      throw new AppError("Transaction not found.", 404);
    }

    const existing = existingRows[0];
    const product = await lockProduct(connection, existing.productCode);
    const nextStock = reverseMovement(product.quantityInStock, existing.transactionType, Number(existing.quantityMoved));

    await connection.execute("DELETE FROM StockTransaction WHERE transactionId = ?", [transactionId]);
    await setProductStock(connection, existing.productCode, nextStock);
    await connection.commit();

    res.json({
      success: true,
      message: "Transaction deleted successfully."
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

const getTransactions = asyncHandler(async (req, res) => {
  const transactionType = req.query.transactionType ? normalizeTransactionType(req.query.transactionType) : null;
  const transactions = await Transaction.findAll({
    search: String(req.query.search || "").trim(),
    transactionType
  });

  res.json({
    success: true,
    data: transactions
  });
});

const getTransaction = asyncHandler(async (req, res) => {
  const transactionId = toPositiveInteger(req.params.id, "transactionId");
  const transaction = await Transaction.findById(transactionId);

  if (!transaction) {
    throw new AppError("Transaction not found.", 404);
  }

  res.json({
    success: true,
    data: transaction
  });
});

module.exports = {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactions,
  getTransaction
};
