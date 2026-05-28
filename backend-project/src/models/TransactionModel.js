const { getPool } = require("../config/database");

const transactionSelect = `
  SELECT
    st.transactionId,
    st.productCode,
    p.productName,
    st.warehouseCode,
    w.warehouseName,
    w.warehouseLocation,
    st.transactionDate,
    st.quantityMoved,
    st.transactionType,
    p.unitPrice,
    (st.quantityMoved * p.unitPrice) AS totalValue,
    st.createdAt,
    st.updatedAt
  FROM StockTransaction st
  INNER JOIN Product p ON p.productCode = st.productCode
  INNER JOIN Warehouse w ON w.warehouseCode = st.warehouseCode
`;

async function findAll(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.search) {
    const keyword = `%${filters.search}%`;
    conditions.push(`(
      st.transactionId LIKE ?
      OR st.productCode LIKE ?
      OR p.productName LIKE ?
      OR st.warehouseCode LIKE ?
      OR w.warehouseName LIKE ?
    )`);
    params.push(keyword, keyword, keyword, keyword, keyword);
  }

  if (filters.transactionType) {
    conditions.push("st.transactionType = ?");
    params.push(filters.transactionType);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    ${transactionSelect}
    ${where}
    ORDER BY st.transactionDate DESC, st.transactionId DESC
  `;

  const [rows] = await getPool().execute(sql, params);
  return rows;
}

async function findById(transactionId) {
  const sql = `
    ${transactionSelect}
    WHERE st.transactionId = ?
  `;
  const [rows] = await getPool().execute(sql, [transactionId]);
  return rows[0] || null;
}

module.exports = {
  findAll,
  findById
};
