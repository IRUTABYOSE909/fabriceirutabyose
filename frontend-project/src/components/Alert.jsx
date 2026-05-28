import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

const styles = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-red-200 bg-red-50 text-red-900",
  info: "border-sky-200 bg-sky-50 text-sky-900"
};

const icons = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info
};

export default function Alert({ type = "info", message }) {
  if (!message) {
    return null;
  }

  const Icon = icons[type] || Info;

  return (
    <div className={`flex items-start gap-2 border px-3 py-2 text-sm ${styles[type] || styles.info}`} style={{ borderRadius: 6 }}>
      <Icon className="mt-0.5 shrink-0" size={17} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
