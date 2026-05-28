const express = require("express");
const {
  dailyReport,
  weeklyReport,
  monthlyReport,
  availableStockReport,
  stockInReport,
  stockOutReport
} = require("../controllers/reportController");

const router = express.Router();

router.get("/daily", dailyReport);
router.get("/weekly", weeklyReport);
router.get("/monthly", monthlyReport);
router.get("/available", availableStockReport);
router.get("/stock-in", stockInReport);
router.get("/stock-out", stockOutReport);

module.exports = router;
