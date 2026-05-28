const Report = require("../models/ReportModel");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { toDateString } = require("../utils/validation");

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function startOfWeek(dateText) {
  const date = new Date(`${dateText}T00:00:00Z`);
  const day = date.getUTCDay() || 7;
  return addDays(date, 1 - day);
}

function monthRange(year, month) {
  const numericYear = Number(year);
  const numericMonth = Number(month);

  if (!Number.isInteger(numericYear) || numericYear < 2000 || numericYear > 2100) {
    throw new AppError("year must be a valid year between 2000 and 2100.", 400);
  }

  if (!Number.isInteger(numericMonth) || numericMonth < 1 || numericMonth > 12) {
    throw new AppError("month must be a valid month from 1 to 12.", 400);
  }

  const start = new Date(Date.UTC(numericYear, numericMonth - 1, 1));
  const end = new Date(Date.UTC(numericYear, numericMonth, 0));
  return {
    startDate: formatDate(start),
    endDate: formatDate(end)
  };
}

const dailyReport = asyncHandler(async (req, res) => {
  const date = toDateString(req.query.date || todayString(), "date");
  const rows = await Report.transactionsBetween(date, date);

  res.json({
    success: true,
    range: { startDate: date, endDate: date },
    data: rows
  });
});

const weeklyReport = asyncHandler(async (req, res) => {
  const selectedDate = toDateString(req.query.startDate || todayString(), "startDate");
  const start = startOfWeek(selectedDate);
  const end = addDays(start, 6);
  const rows = await Report.transactionsBetween(formatDate(start), formatDate(end));

  res.json({
    success: true,
    range: { startDate: formatDate(start), endDate: formatDate(end) },
    data: rows
  });
});

const monthlyReport = asyncHandler(async (req, res) => {
  const now = new Date();
  const year = req.query.year || now.getUTCFullYear();
  const month = req.query.month || now.getUTCMonth() + 1;
  const { startDate, endDate } = monthRange(year, month);
  const rows = await Report.transactionsBetween(startDate, endDate);

  res.json({
    success: true,
    range: { startDate, endDate },
    data: rows
  });
});

const availableStockReport = asyncHandler(async (req, res) => {
  const rows = await Report.availableStock();

  res.json({
    success: true,
    data: rows
  });
});

const stockInReport = asyncHandler(async (req, res) => {
  const startDate = toDateString(req.query.startDate || "1970-01-01", "startDate");
  const endDate = toDateString(req.query.endDate || todayString(), "endDate");
  if (startDate > endDate) {
    throw new AppError("startDate cannot be after endDate.", 400);
  }
  const rows = await Report.transactionsBetween(startDate, endDate, "IN");

  res.json({
    success: true,
    range: { startDate, endDate },
    data: rows
  });
});

const stockOutReport = asyncHandler(async (req, res) => {
  const startDate = toDateString(req.query.startDate || "1970-01-01", "startDate");
  const endDate = toDateString(req.query.endDate || todayString(), "endDate");
  if (startDate > endDate) {
    throw new AppError("startDate cannot be after endDate.", 400);
  }
  const rows = await Report.transactionsBetween(startDate, endDate, "OUT");

  res.json({
    success: true,
    range: { startDate, endDate },
    data: rows
  });
});

module.exports = {
  dailyReport,
  weeklyReport,
  monthlyReport,
  availableStockReport,
  stockInReport,
  stockOutReport
};
