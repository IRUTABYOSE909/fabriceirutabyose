const express = require("express");
const { addWarehouse, getWarehouses } = require("../controllers/warehouseController");

const router = express.Router();

router.route("/").get(getWarehouses).post(addWarehouse);

module.exports = router;
