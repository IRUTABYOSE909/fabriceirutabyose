const Warehouse = require("../models/WarehouseModel");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, cleanString } = require("../utils/validation");

const addWarehouse = asyncHandler(async (req, res) => {
  requireFields(req.body, ["warehouseCode", "warehouseName", "warehouseLocation"]);

  const warehouse = {
    warehouseCode: cleanString(req.body.warehouseCode, "warehouseCode", 50),
    warehouseName: cleanString(req.body.warehouseName, "warehouseName", 120),
    warehouseLocation: cleanString(req.body.warehouseLocation, "warehouseLocation", 150)
  };

  const existing = await Warehouse.findByCode(warehouse.warehouseCode);
  if (existing) {
    throw new AppError("A warehouse with this warehouse code already exists.", 409);
  }

  const created = await Warehouse.create(warehouse);

  res.status(201).json({
    success: true,
    message: "Warehouse added successfully.",
    data: created
  });
});

const getWarehouses = asyncHandler(async (req, res) => {
  const warehouses = await Warehouse.findAll(String(req.query.search || "").trim());

  res.json({
    success: true,
    data: warehouses
  });
});

module.exports = {
  addWarehouse,
  getWarehouses
};
