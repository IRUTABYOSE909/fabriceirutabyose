import { useEffect, useMemo, useState } from "react";
import { RefreshCcw, Search, Warehouse as WarehouseIcon } from "lucide-react";
import Alert from "../components/Alert";
import Loading from "../components/Loading";
import PageHeader from "../components/PageHeader";
import api, { getErrorMessage } from "../services/api";

const initialForm = {
  warehouseCode: "",
  warehouseName: "",
  warehouseLocation: ""
};

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadWarehouses() {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/warehouses");
      setWarehouses(response.data.data || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWarehouses();
  }, []);

  const filteredWarehouses = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return warehouses;
    }
    return warehouses.filter((warehouse) =>
      [warehouse.warehouseCode, warehouse.warehouseName, warehouse.warehouseLocation]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [warehouses, search]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (Object.values(form).some((value) => !String(value).trim())) {
      setError("All warehouse fields are required.");
      return;
    }

    try {
      setSaving(true);
      await api.post("/warehouses", form);
      setMessage("Warehouse added successfully.");
      setForm(initialForm);
      await loadWarehouses();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader title="Warehouse" subtitle="Create warehouse locations used by stock transactions." />

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <section className="panel p-5">
          <h2 className="text-base font-black text-slate-950">Add Warehouse</h2>
          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <Alert type="success" message={message} />
            <Alert type="error" message={error} />

            <div>
              <label className="label" htmlFor="warehouseCode">Warehouse Code</label>
              <input className="input" id="warehouseCode" name="warehouseCode" value={form.warehouseCode} onChange={updateField} />
            </div>
            <div>
              <label className="label" htmlFor="warehouseName">Warehouse Name</label>
              <input className="input" id="warehouseName" name="warehouseName" value={form.warehouseName} onChange={updateField} />
            </div>
            <div>
              <label className="label" htmlFor="warehouseLocation">Warehouse Location</label>
              <input className="input" id="warehouseLocation" name="warehouseLocation" value={form.warehouseLocation} onChange={updateField} />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={saving}>
              <WarehouseIcon size={18} aria-hidden="true" />
              {saving ? "Saving..." : "Add Warehouse"}
            </button>
          </form>
        </section>

        <section className="panel overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-black text-slate-950">Warehouses</h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={17} aria-hidden="true" />
                <input
                  className="input pl-9 sm:w-64"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search warehouses"
                />
              </div>
              <button type="button" className="btn-secondary" onClick={loadWarehouses}>
                <RefreshCcw size={17} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-5">
                <Loading label="Loading warehouses" />
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Code</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredWarehouses.map((warehouse) => (
                    <tr key={warehouse.warehouseCode}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{warehouse.warehouseCode}</td>
                      <td className="px-4 py-3 text-slate-800">{warehouse.warehouseName}</td>
                      <td className="px-4 py-3 text-slate-700">{warehouse.warehouseLocation}</td>
                    </tr>
                  ))}
                  {filteredWarehouses.length === 0 && (
                    <tr>
                      <td colSpan="3" className="px-4 py-8 text-center text-slate-500">
                        No warehouses found.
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
