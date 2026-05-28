const { getPool } = require("../config/database");

async function create(product) {
  const sql = `
    INSERT INTO Product
      (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  await getPool().execute(sql, [
    product.productCode,
    product.productName,
    product.category,
    product.quantityInStock,
    product.unitPrice,
    product.supplierName,
    product.dateReceived
  ]);

  return findByCode(product.productCode);
}

async function findByCode(productCode) {
  const [rows] = await getPool().execute("SELECT * FROM Product WHERE productCode = ?", [productCode]);
  return rows[0] || null;
}

async function findAll(search = "") {
  const keyword = `%${search}%`;
  const params = [keyword, keyword, keyword, keyword];
  const sql = `
    SELECT *
    FROM Product
    WHERE productCode LIKE ?
       OR productName LIKE ?
       OR category LIKE ?
       OR supplierName LIKE ?
    ORDER BY productName ASC
  `;

  const [rows] = await getPool().execute(sql, params);
  return rows;
}

module.exports = {
  create,
  findByCode,
  findAll
};
