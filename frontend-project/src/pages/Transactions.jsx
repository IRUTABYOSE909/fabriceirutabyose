import { useEffect, useMemo, useState } from "react";
import { ClipboardPlus, Pencil, RefreshCcw, RotateCcw, Search, Trash2 } from "lucide-react";
import Alert from "../components/Alert";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency, formatNumber, today } from "../utils/formatters";

const initialForm = {
  productCode: "",
  warehouseCode: "",
  transactionDate: today(),
  quantityMoved: "",
  transactionType: "IN"
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedTransactionId, setSelectedTransactionId] = useState("");
  const [retrieveId, setRetrieveId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");
      const [transactionsResponse, productsResponse, warehousesResponse] = await Promise.all([
        api.get("/transactions"),
        api.get("/products"),
        api.get("/warehouses")
      ]);
      setTransactions(transactionsResponse.data.data || []);
      setProducts(productsResponse.data.data || []);
      setWarehouses(warehousesResponse.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredTransactions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return transactions;
    }
    return transactions.filter((transaction) =>
      [
        transaction.transactionId,
        transaction.productCode,
        transaction.productName,
        transaction.warehouseCode,
        transaction.warehouseName,
        transaction.transactionType
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [transactions, search]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
    setSelectedTransactionId("");
    setRetrieveId("");
    setMessage("");
    setError("");
  }

  function validateForm() {
    if (Object.values(form).some((value) => !String(value).trim())) {
      return "All transaction fields are required.";
    }
    if (!Number.isInteger(Number(form.quantityMoved)) || Number(form.quantityMoved) <= 0) {
      return "Quantity moved must be a positive whole number.";
    }
    return "";
  }

  function loadTransactionIntoForm(transaction) {
    setSelectedTransactionId(String(transaction.transactionId));
    setRetrieveId(String(transaction.transactionId));
    setForm({
      productCode: transaction.productCode,
      warehouseCode: transaction.warehouseCode,
      transactionDate: transaction.transactionDate,
      quantityMoved: String(transaction.quantityMoved),
      transactionType: transaction.transactionType
    });
    setMessage(`Transaction ${transaction.transactionId} loaded.`);
    setError("");
  }

  async function handleCreate(event) {
    event.preventDefault();
    const validationError = validateForm();
    setError("");
    setMessage("");

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      await api.post("/transactions", {
        ...form,
        quantityMoved: Number(form.quantityMoved)
      });
      setMessage("Transaction added successfully.");
      setForm(initialForm);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate() {
    const validationError = validateForm();
    setError("");
    setMessage("");

    if (!selectedTransactionId) {
      setError("Retrieve or load a transaction before updating.");
      return;
    }

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      await api.put(`/transactions/${selectedTransactionId}`, {
        ...form,
        quantityMoved: Number(form.quantityMoved)
      });
      setMessage("Transaction updated successfully.");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError("");
    setMessage("");

    if (!selectedTransactionId) {
      setError("Retrieve or load a transaction before deleting.");
      return;
    }

    if (!window.confirm(`Delete transaction ${selectedTransactionId}?`)) {
      return;
    }

    try {
      setSaving(true);
      await api.delete(`/transactions/${selectedTransactionId}`);
      setMessage("Transaction deleted successfully.");
      resetForm();
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleRetrieve() {
    setError("");
    setMessage("");

    if (!retrieveId.trim()) {
      setError("Enter a transaction ID to retrieve.");
      return;
    }

    try {
      setSaving(true);
      const response = await api.get(`/transactions/${retrieveId.trim()}`);
      loadTransactionIntoForm(response.data.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader title="Transactions" subtitle="Add, retrieve, update and delete stock movements." />

      <div className="grid gap-6 xl:grid-cols-[440px_1fr]">
        <section className="panel p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-950">Transaction Form</h2>
              <p className="mt-1 text-sm text-slate-500">
                {selectedTransactionId ? `Editing transaction ${selectedTransactionId}` : "New transaction"}
              </p>
            </div>
            <button type="button" className="btn-secondary" onClick={resetForm}>
              <RotateCcw size={17} aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="mt-4 flex gap-2">
            <input
              className="input"
              value={retrieveId}
              onChange={(event) => setRetrieveId(event.target.value)}
              placeholder="Transaction ID"
            />
            <button type="button" className="btn-secondary shrink-0" onClick={handleRetrieve} disabled={saving}>
              <Search size={17} aria-hidden="true" />
              Retrieve
            </button>
          </div>

          <form className="mt-4 space-y-4" onSubmit={handleCreate}>
            <Alert type="success" message={message} />
            <Alert type="error" message={error} />

            <div>
              <label className="label" htmlFor="productCode">Product</label>
              <select className="input" id="productCode" name="productCode" value={form.productCode} onChange={updateField}>
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.productCode} value={product.productCode}>
                    {product.productCode} - {product.productName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="warehouseCode">Warehouse</label>
              <select className="input" id="warehouseCode" name="warehouseCode" value={form.warehouseCode} onChange={updateField}>
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.warehouseCode} value={warehouse.warehouseCode}>
                    {warehouse.warehouseCode} - {warehouse.warehouseName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="transactionDate">Transaction Date</label>
                <input className="input" id="transactionDate" name="transactionDate" type="date" value={form.transactionDate} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="quantityMoved">Quantity Moved</label>
                <input className="input" id="quantityMoved" name="quantityMoved" type="number" min="1" value={form.quantityMoved} onChange={updateField} />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="transactionType">Transaction Type</label>
              <select className="input" id="transactionType" name="transactionType" value={form.transactionType} onChange={updateField}>
                <option value="IN">IN</option>
                <option value="OUT">OUT</option>
              </select>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <button type="submit" className="btn-primary" disabled={saving}>
                <ClipboardPlus size={18} aria-hidden="true" />
                Add
              </button>
              <button type="button" className="btn-secondary" onClick={handleUpdate} disabled={saving}>
                <Pencil size={17} aria-hidden="true" />
                Update
              </button>
              <button type="button" className="btn-danger" onClick={handleDelete} disabled={saving}>
                <Trash2 size={17} aria-hidden="true" />
                Delete
              </button>
            </div>
          </form>
        </section>

        <section className="panel overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-black text-slate-950">Transaction Records</h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={17} aria-hidden="true" />
                <input
                  className="input pl-9 sm:w-64"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search transactions"
                />
              </div>
              <button type="button" className="btn-secondary" onClick={loadData}>
                <RefreshCcw size={17} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-5">
                <Loading label="Loading transactions" />
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">ID</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Date</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Product</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Warehouse</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Type</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Qty</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Value</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.transactionId}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{transaction.transactionId}</td>
                      <td className="px-4 py-3 text-slate-700">{transaction.transactionDate}</td>
                      <td className="px-4 py-3 text-slate-800">{transaction.productName}</td>
                      <td className="px-4 py-3 text-slate-700">{transaction.warehouseName}</td>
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
                      <td className="px-4 py-3 text-right text-slate-700">{formatNumber(transaction.quantityMoved)}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{formatCurrency(transaction.totalValue)}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" className="btn-secondary min-h-9 px-3 py-1.5" onClick={() => loadTransactionIntoForm(transaction)}>
                          <Pencil size={16} aria-hidden="true" />
                          Load
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-4 py-8 text-center text-slate-500">
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
