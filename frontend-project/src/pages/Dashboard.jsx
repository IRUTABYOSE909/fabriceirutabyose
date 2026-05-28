import { useEffect, useMemo, useState } from "react";
import { Boxes, ClipboardList, Package, TrendingDown, TrendingUp, Warehouse } from "lucide-react";
import Alert from "../components/Alert";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency, formatNumber } from "../utils/formatters";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [availableStock, setAvailableStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");
        const [productsResponse, warehousesResponse, transactionsResponse, stockResponse] = await Promise.all([
          api.get("/products"),
          api.get("/warehouses"),
          api.get("/transactions"),
          api.get("/reports/available")
        ]);

        setProducts(productsResponse.data.data || []);
        setWarehouses(warehousesResponse.data.data || []);
        setTransactions(transactionsResponse.data.data || []);
        setAvailableStock(stockResponse.data.data || []);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const totals = useMemo(() => {
    const stockValue = availableStock.reduce((sum, item) => sum + Number(item.totalValue || 0), 0);
    const stockIn = transactions.filter((transaction) => transaction.transactionType === "IN").length;
    const stockOut = transactions.filter((transaction) => transaction.transactionType === "OUT").length;

    return { stockValue, stockIn, stockOut };
  }, [availableStock, transactions]);

  const stats = [
    { label: "Products", value: products.length, icon: Package, tone: "bg-emerald-50 text-emerald-700" },
    { label: "Warehouses", value: warehouses.length, icon: Warehouse, tone: "bg-sky-50 text-sky-700" },
    { label: "Transactions", value: transactions.length, icon: ClipboardList, tone: "bg-amber-50 text-amber-700" },
    { label: "Stock Value", value: formatCurrency(totals.stockValue), icon: Boxes, tone: "bg-slate-100 text-slate-800" }
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Current stock position and recent movement summary." />
      <Alert type="error" message={error} />

      {loading ? (
        <div className="panel p-5">
          <Loading label="Loading dashboard" />
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="panel p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                      <p className="mt-2 text-2xl font-black tracking-normal text-slate-950">{stat.value}</p>
                    </div>
                    <span className={`inline-flex h-11 w-11 items-center justify-center ${stat.tone}`} style={{ borderRadius: 8 }}>
                      <Icon size={22} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="panel p-5">
              <h2 className="text-base font-black text-slate-950">Stock Movement</h2>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="border border-emerald-200 bg-emerald-50 p-4" style={{ borderRadius: 8 }}>
                  <div className="flex items-center gap-2 text-emerald-800">
                    <TrendingUp size={18} aria-hidden="true" />
                    <span className="text-sm font-semibold">Stock In</span>
                  </div>
                  <p className="mt-3 text-2xl font-black text-emerald-900">{formatNumber(totals.stockIn)}</p>
                </div>
                <div className="border border-red-200 bg-red-50 p-4" style={{ borderRadius: 8 }}>
                  <div className="flex items-center gap-2 text-red-800">
                    <TrendingDown size={18} aria-hidden="true" />
                    <span className="text-sm font-semibold">Stock Out</span>
                  </div>
                  <p className="mt-3 text-2xl font-black text-red-900">{formatNumber(totals.stockOut)}</p>
                </div>
              </div>
            </div>

            <div className="panel overflow-hidden">
              <div className="border-b border-slate-200 p-5">
                <h2 className="text-base font-black text-slate-950">Recent Transactions</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Date</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Product</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Type</th>
                      <th className="px-4 py-3 text-right font-semibold text-slate-600">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {transactions.slice(0, 6).map((transaction) => (
                      <tr key={transaction.transactionId}>
                        <td className="px-4 py-3 text-slate-700">{transaction.transactionDate}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{transaction.productName}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`badge ${
                              transaction.transactionType === "IN"
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-red-50 text-red-800"
                            }`}
                          >
                            {transaction.transactionType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">{transaction.quantityMoved}</td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-4 py-8 text-center text-slate-500">
                          No transactions recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
