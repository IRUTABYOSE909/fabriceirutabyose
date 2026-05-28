import { useEffect, useMemo, useState } from "react";
import { Download, FileBarChart, Printer, RefreshCcw } from "lucide-react";
import Alert from "../components/Alert";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import api, { getErrorMessage } from "../services/api";
import { currentMonth, currentYear, formatCurrency, formatNumber, today } from "../utils/formatters";

const reportTypes = [
  { key: "daily", label: "Daily", endpoint: "/reports/daily" },
  { key: "weekly", label: "Weekly", endpoint: "/reports/weekly" },
  { key: "monthly", label: "Monthly", endpoint: "/reports/monthly" },
  { key: "available", label: "Available Stock", endpoint: "/reports/available" },
  { key: "stock-in", label: "Stock In", endpoint: "/reports/stock-in" },
  { key: "stock-out", label: "Stock Out", endpoint: "/reports/stock-out" }
];

const transactionColumns = [
  { key: "transactionId", label: "ID" },
  { key: "transactionDate", label: "Date" },
  { key: "productCode", label: "Product Code" },
  { key: "productName", label: "Product" },
  { key: "category", label: "Category" },
  { key: "warehouseName", label: "Warehouse" },
  { key: "transactionType", label: "Type" },
  { key: "quantityMoved", label: "Qty", align: "right", format: formatNumber },
  { key: "totalValue", label: "Value", align: "right", format: formatCurrency }
];

const availableColumns = [
  { key: "productCode", label: "Code" },
  { key: "productName", label: "Product" },
  { key: "category", label: "Category" },
  { key: "quantityInStock", label: "Available Qty", align: "right", format: formatNumber },
  { key: "unitPrice", label: "Unit Price", align: "right", format: formatCurrency },
  { key: "totalValue", label: "Stock Value", align: "right", format: formatCurrency },
  { key: "supplierName", label: "Supplier" },
  { key: "dateReceived", label: "Received" }
];

export default function Reports() {
  const [activeReport, setActiveReport] = useState("daily");
  const [filters, setFilters] = useState({
    date: today(),
    startDate: today(),
    endDate: today(),
    month: currentMonth(),
    year: currentYear()
  });
  const [rows, setRows] = useState([]);
  const [range, setRange] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedReport = reportTypes.find((report) => report.key === activeReport) || reportTypes[0];
  const columns = activeReport === "available" ? availableColumns : transactionColumns;

  const summary = useMemo(() => {
    const quantity = rows.reduce((sum, row) => sum + Number(row.quantityMoved || row.quantityInStock || 0), 0);
    const value = rows.reduce((sum, row) => sum + Number(row.totalValue || 0), 0);
    return { quantity, value };
  }, [rows]);

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function buildParams() {
    if (activeReport === "daily") {
      return { date: filters.date };
    }
    if (activeReport === "weekly") {
      return { startDate: filters.startDate };
    }
    if (activeReport === "monthly") {
      return { month: filters.month, year: filters.year };
    }
    if (["stock-in", "stock-out"].includes(activeReport)) {
      return { startDate: filters.startDate, endDate: filters.endDate };
    }
    return {};
  }

  async function loadReport() {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(selectedReport.endpoint, { params: buildParams() });
      setRows(response.data.data || []);
      setRange(response.data.range || null);
    } catch (requestError) {
      setRows([]);
      setRange(null);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
  }, [activeReport]);

  function exportCsv() {
    const header = columns.map((column) => column.label);
    const body = rows.map((row) =>
      columns.map((column) => `"${String(row[column.key] ?? "").replaceAll('"', '""')}"`).join(",")
    );
    const csv = [header.join(","), ...body].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `stockhub-${activeReport}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Generate daily, weekly, monthly and stock movement reports."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => window.print()}>
              <Printer size={17} aria-hidden="true" />
              Print
            </button>
            <button type="button" className="btn-secondary" onClick={exportCsv} disabled={rows.length === 0}>
              <Download size={17} aria-hidden="true" />
              Export
            </button>
          </>
        }
      />

      <div className="space-y-6">
        <section className="panel p-5 no-print">
          <div className="flex flex-wrap gap-2">
            {reportTypes.map((report) => (
              <button
                type="button"
                key={report.key}
                className={activeReport === report.key ? "btn-primary" : "btn-secondary"}
                onClick={() => setActiveReport(report.key)}
              >
                <FileBarChart size={17} aria-hidden="true" />
                {report.label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            {activeReport === "daily" && (
              <div>
                <label className="label" htmlFor="date">Date</label>
                <input className="input" id="date" name="date" type="date" value={filters.date} onChange={updateFilter} />
              </div>
            )}

            {activeReport === "weekly" && (
              <div>
                <label className="label" htmlFor="startDate">Week Date</label>
                <input className="input" id="startDate" name="startDate" type="date" value={filters.startDate} onChange={updateFilter} />
              </div>
            )}

            {activeReport === "monthly" && (
              <>
                <div>
                  <label className="label" htmlFor="month">Month</label>
                  <select className="input" id="month" name="month" value={filters.month} onChange={updateFilter}>
                    {Array.from({ length: 12 }, (_, index) => (
                      <option key={index + 1} value={String(index + 1)}>
                        {index + 1}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="year">Year</label>
                  <input className="input" id="year" name="year" type="number" value={filters.year} onChange={updateFilter} />
                </div>
              </>
            )}

            {["stock-in", "stock-out"].includes(activeReport) && (
              <>
                <div>
                  <label className="label" htmlFor="rangeStartDate">Start Date</label>
                  <input className="input" id="rangeStartDate" name="startDate" type="date" value={filters.startDate} onChange={updateFilter} />
                </div>
                <div>
                  <label className="label" htmlFor="rangeEndDate">End Date</label>
                  <input className="input" id="rangeEndDate" name="endDate" type="date" value={filters.endDate} onChange={updateFilter} />
                </div>
              </>
            )}

            <div className="flex items-end">
              <button type="button" className="btn-primary w-full" onClick={loadReport} disabled={loading}>
                <RefreshCcw size={17} aria-hidden="true" />
                Generate
              </button>
            </div>
          </div>
        </section>

        <Alert type="error" message={error} />

        <section className="panel print-area overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-950">{selectedReport.label} Report</h2>
              {range && (
                <p className="mt-1 text-sm text-slate-500">
                  {range.startDate} to {range.endDate}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-right">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Records</p>
                <p className="text-lg font-black text-slate-950">{formatNumber(rows.length)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Value</p>
                <p className="text-lg font-black text-slate-950">{formatCurrency(summary.value)}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-5">
                <Loading label="Generating report" />
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        className={`px-4 py-3 font-semibold text-slate-600 ${
                          column.align === "right" ? "text-right" : "text-left"
                        }`}
                      >
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {rows.map((row, index) => (
                    <tr key={`${row.transactionId || row.productCode}-${index}`}>
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className={`px-4 py-3 text-slate-700 ${column.align === "right" ? "text-right" : "text-left"}`}
                        >
                          {column.format ? column.format(row[column.key]) : row[column.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500">
                        No report records found.
                      </td>
                    </tr>
                  )}
                </tbody>
                {rows.length > 0 && (
                  <tfoot className="bg-slate-50">
                    <tr>
                      <td colSpan={columns.length} className="px-4 py-3 text-right font-black text-slate-900">
                        Total quantity: {formatNumber(summary.quantity)} | Total value: {formatCurrency(summary.value)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
