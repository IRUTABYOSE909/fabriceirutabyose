export function formatCurrency(value) {
  return new Intl.NumberFormat("en-RW", {
    style: "currency",
    currency: "RWF",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(Number(value || 0));
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function currentMonth() {
  return String(new Date().getMonth() + 1);
}

export function currentYear() {
  return String(new Date().getFullYear());
}
