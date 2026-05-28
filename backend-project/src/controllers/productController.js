const Product = require("../models/ProductModel");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const {
  requireFields,
  cleanString,
  toNonNegativeInteger,
  toNonNegativeMoney,
  toDateString
} = require("../utils/validation");

const addProduct = asyncHandler(async (req, res) => {
  requireFields(req.body, [
    "productCode",
    "productName",
    "category",
    "quantityInStock",
    "unitPrice",
    "supplierName",
    "dateReceived"
  ]);

  const product = {
    productCode: cleanString(req.body.productCode, "productCode", 50),
    productName: cleanString(req.body.productName, "productName", 120),
    category: cleanString(req.body.category, "category", 80),
    quantityInStock: toNonNegativeInteger(req.body.quantityInStock, "quantityInStock"),
    unitPrice: toNonNegativeMoney(req.body.unitPrice, "unitPrice"),
    supplierName: cleanString(req.body.supplierName, "supplierName", 120),
    dateReceived: toDateString(req.body.dateReceived, "dateReceived")
  };

  const existing = await Product.findByCode(product.productCode);
  if (existing) {
    throw new AppError("A product with this product code already exists.", 409);
  }

  const created = await Product.create(product);

  res.status(201).json({
    success: true,
    message: "Product added successfully.",
    data: created
  });
});

const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.findAll(String(req.query.search || "").trim());

  res.json({
    success: true,
    data: products
  });
});

module.exports = {
  addProduct,
  getProducts
};
