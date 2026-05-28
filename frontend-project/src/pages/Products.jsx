import { useEffect, useMemo, useState } from "react";
import { PackagePlus, RefreshCcw, Search } from "lucide-react";
import Alert from "../components/Alert";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency, formatNumber, today } from "../utils/formatters";

const initialForm = {
  productCode: "",
  productName: "",
  category: "",
  quantityInStock: "",
  unitPrice: "",
  supplierName: "",
  dateReceived: today()
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/products");
      setProducts(response.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return products;
    }
    return products.filter((product) =>
      [product.productCode, product.productName, product.category, product.supplierName]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [products, search]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validateForm() {
    if (Object.values(form).some((value) => String(value).trim() === "")) {
      return "All product fields are required.";
    }
    if (Number(form.quantityInStock) < 0 || !Number.isInteger(Number(form.quantityInStock))) {
      return "Quantity in stock must be a non-negative whole number.";
    }
    if (Number(form.unitPrice) < 0) {
      return "Unit price must be a non-negative number.";
    }
    return "";
  }

  async function handleSubmit(event) {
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
      await api.post("/products", {
        ...form,
        quantityInStock: Number(form.quantityInStock),
        unitPrice: Number(form.unitPrice)
      });
      setMessage("Product added successfully.");
      setForm(initialForm);
      await loadProducts();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader title="Product" subtitle="Register stock items and monitor available quantities." />

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <section className="panel p-5">
          <h2 className="text-base font-black text-slate-950">Add Product</h2>
          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <Alert type="success" message={message} />
            <Alert type="error" message={error} />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <div>
                <label className="label" htmlFor="productCode">Product Code</label>
                <input className="input" id="productCode" name="productCode" value={form.productCode} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="productName">Product Name</label>
                <input className="input" id="productName" name="productName" value={form.productName} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="category">Category</label>
                <input className="input" id="category" name="category" value={form.category} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="quantityInStock">Quantity In Stock</label>
                <input className="input" id="quantityInStock" name="quantityInStock" type="number" min="0" value={form.quantityInStock} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="unitPrice">Unit Price</label>
                <input className="input" id="unitPrice" name="unitPrice" type="number" min="0" step="0.01" value={form.unitPrice} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="supplierName">Supplier Name</label>
                <input className="input" id="supplierName" name="supplierName" value={form.supplierName} onChange={updateField} />
              </div>
              <div>
                <label className="label" htmlFor="dateReceived">Date Received</label>
                <input className="input" id="dateReceived" name="dateReceived" type="date" value={form.dateReceived} onChange={updateField} />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full" disabled={saving}>
              <PackagePlus size={18} aria-hidden="true" />
              {saving ? "Saving..." : "Add Product"}
            </button>
          </form>
        </section>

        <section className="panel overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-black text-slate-950">Products</h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={17} aria-hidden="true" />
                <input
                  className="input pl-9 sm:w-64"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products"
                />
              </div>
              <button type="button" className="btn-secondary" onClick={loadProducts}>
                <RefreshCcw size={17} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-5">
                <Loading label="Loading products" />
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Code</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Product</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Category</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Qty</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Unit Price</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Supplier</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredProducts.map((product) => (
                    <tr key={product.productCode}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{product.productCode}</td>
                      <td className="px-4 py-3 text-slate-800">{product.productName}</td>
                      <td className="px-4 py-3 text-slate-700">{product.category}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{formatNumber(product.quantityInStock)}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{formatCurrency(product.unitPrice)}</td>
                      <td className="px-4 py-3 text-slate-700">{product.supplierName}</td>
                      <td className="px-4 py-3 text-slate-700">{product.dateReceived}</td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                        No products found.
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
