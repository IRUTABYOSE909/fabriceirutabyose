const { getPool } = require("../config/database");

async function create(warehouse) {
  const sql = `
    INSERT INTO Warehouse (warehouseCode, warehouseName, warehouseLocation)
    VALUES (?, ?, ?)
  `;

  await getPool().execute(sql, [
    warehouse.warehouseCode,
    warehouse.warehouseName,
    warehouse.warehouseLocation
  ]);

  return findByCode(warehouse.warehouseCode);
}

async function findByCode(warehouseCode) {
  const [rows] = await getPool().execute("SELECT * FROM Warehouse WHERE warehouseCode = ?", [warehouseCode]);
  return rows[0] || null;
}

async function findAll(search = "") {
  const keyword = `%${search}%`;
  const sql = `
    SELECT *
    FROM Warehouse
    WHERE warehouseCode LIKE ?
       OR warehouseName LIKE ?
       OR warehouseLocation LIKE ?
    ORDER BY warehouseName ASC
  `;

  const [rows] = await getPool().execute(sql, [keyword, keyword, keyword]);
  return rows;
}

module.exports = {
  create,
  findByCode,
  findAll
};
