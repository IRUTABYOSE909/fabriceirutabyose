const express = require("express");
const {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactions,
  getTransaction
} = require("../controllers/transactionController");

const router = express.Router();

router.route("/").get(getTransactions).post(addTransaction);
router.route("/:id").get(getTransaction).put(updateTransaction).delete(deleteTransaction);

module.exports = router;
