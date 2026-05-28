import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Boxes, LockKeyhole, LogIn } from "lucide-react";
import Alert from "../components/Alert";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const destination = location.state?.from?.pathname || "/";

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.username.trim() || !form.password.trim()) {
      setError("Username and password are required.");
      return;
    }

    try {
      setLoading(true);
      await login(form);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden border border-slate-200 bg-white shadow-soft lg:grid-cols-[1fr_420px]" style={{ borderRadius: 8 }}>
        <section className="flex min-h-[440px] flex-col justify-between bg-slate-950 p-8 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center bg-emerald-600" style={{ borderRadius: 8 }}>
              <Boxes size={26} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-black tracking-normal">StockHub Ltd</h1>
              <p className="text-sm text-slate-300">Stock Management System</p>
            </div>
          </div>

          <div>
            <p className="max-w-lg text-3xl font-black leading-tight tracking-normal">
              Wholesale and retail inventory control for Kigali operations.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">
              Secure product, warehouse, transaction and stock report management in one responsive web application.
            </p>
          </div>
        </section>

        <section className="p-6 sm:p-8">
          <div className="mb-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center bg-emerald-50 text-emerald-700" style={{ borderRadius: 8 }}>
              <LockKeyhole size={20} aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-black tracking-normal text-slate-950">Login</h2>
            <p className="mt-1 text-sm text-slate-600">Use your administrator account to continue.</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Alert type="error" message={error} />

            <div>
              <label className="label" htmlFor="username">
                Username
              </label>
              <input
                className="input"
                id="username"
                name="username"
                value={form.username}
                onChange={updateField}
                autoComplete="username"
                placeholder="admin"
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                className="input"
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                autoComplete="current-password"
                placeholder="admin123"
              />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              <LogIn size={18} aria-hidden="true" />
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
