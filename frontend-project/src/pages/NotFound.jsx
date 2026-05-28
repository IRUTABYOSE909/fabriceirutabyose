import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="panel max-w-md p-6 text-center">
        <h1 className="text-2xl font-black text-slate-950">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">The page you requested is not available.</p>
        <Link to="/" className="btn-primary mt-5">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
