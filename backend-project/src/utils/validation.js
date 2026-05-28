const AppError = require("./AppError");

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function requireFields(payload, fields) {
  const missing = fields.filter((field) => isEmpty(payload[field]));
  if (missing.length > 0) {
    throw new AppError(`Required field(s) missing: ${missing.join(", ")}`, 400);
  }
}

function cleanString(value, fieldName, maxLength = 150) {
  const text = String(value || "").trim();
  if (!text) {
    throw new AppError(`${fieldName} is required.`, 400);
  }
  if (text.length > maxLength) {
    throw new AppError(`${fieldName} must be ${maxLength} characters or fewer.`, 400);
  }
  return text;
}

function toNonNegativeInteger(value, fieldName) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new AppError(`${fieldName} must be a non-negative whole number.`, 400);
  }
  return number;
}

function toPositiveInteger(value, fieldName) {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    throw new AppError(`${fieldName} must be a positive whole number.`, 400);
  }
  return number;
}

function toNonNegativeMoney(value, fieldName) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new AppError(`${fieldName} must be a non-negative number.`, 400);
  }
  return Number(number.toFixed(2));
}

function toDateString(value, fieldName) {
  const text = cleanString(value, fieldName, 10);
  const isFormatValid = /^\d{4}-\d{2}-\d{2}$/.test(text);
  const date = new Date(`${text}T00:00:00Z`);

  if (!isFormatValid || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw new AppError(`${fieldName} must be a valid date in YYYY-MM-DD format.`, 400);
  }

  return text;
}

function normalizeTransactionType(value) {
  const type = String(value || "").trim().toUpperCase();
  if (!["IN", "OUT"].includes(type)) {
    throw new AppError("transactionType must be either IN or OUT.", 400);
  }
  return type;
}

module.exports = {
  requireFields,
  cleanString,
  toNonNegativeInteger,
  toPositiveInteger,
  toNonNegativeMoney,
  toDateString,
  normalizeTransactionType
};
