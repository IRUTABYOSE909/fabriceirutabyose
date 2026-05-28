const { getPool } = require("../config/database");

const transactionReportSelect = `
  SELECT
    st.transactionId,
    st.transactionDate,
    st.transactionType,
    st.quantityMoved,
    st.productCode,
    p.productName,
    p.category,
    st.warehouseCode,
    w.warehouseName,
    p.unitPrice,
    (st.quantityMoved * p.unitPrice) AS totalValue
  FROM StockTransaction st
  INNER JOIN Product p ON p.productCode = st.productCode
  INNER JOIN Warehouse w ON w.warehouseCode = st.warehouseCode
`;

async function transactionsBetween(startDate, endDate, transactionType = null) {
  const params = [startDate, endDate];
  let typeFilter = "";

  if (transactionType) {
    typeFilter = "AND st.transactionType = ?";
    params.push(transactionType);
  }

  const sql = `
    ${transactionReportSelect}
    WHERE st.transactionDate BETWEEN ? AND ?
    ${typeFilter}
    ORDER BY st.transactionDate DESC, st.transactionId DESC
  `;

  const [rows] = await getPool().execute(sql, params);
  return rows;
}

async function availableStock() {
  const sql = `
    SELECT
      productCode,
      productName,
      category,
      quantityInStock,
      unitPrice,
      (quantityInStock * unitPrice) AS totalValue,
      supplierName,
      dateReceived
    FROM Product
    ORDER BY productName ASC
  `;

  const [rows] = await getPool().execute(sql);
  return rows;
}

module.exports = {
  transactionsBetween,
  availableStock
};
