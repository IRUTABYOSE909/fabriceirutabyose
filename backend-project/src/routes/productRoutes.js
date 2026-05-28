const express = require("express");
const { addProduct, getProducts } = require("../controllers/productController");

const router = express.Router();

router.route("/").get(getProducts).post(addProduct);

module.exports = router;
