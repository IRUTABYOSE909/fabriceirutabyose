import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Boxes,
  ClipboardList,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Warehouse,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const menuItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Product", icon: Package },
  { to: "/warehouses", label: "Warehouse", icon: Warehouse },
  { to: "/transactions", label: "Transactions", icon: ClipboardList },
  { to: "/reports", label: "Reports", icon: FileBarChart }
];

function NavItem({ item, onClick }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={({ isActive }) =>
        `inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold transition ${
          isActive
            ? "bg-emerald-700 text-white"
            : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
        }`
      }
      style={{ borderRadius: 6 }}
    >
      <Icon size={18} aria-hidden="true" />
      {item.label}
    </NavLink>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-slate-950">
          <span className="inline-flex h-10 w-10 items-center justify-center bg-emerald-700 text-white" style={{ borderRadius: 8 }}>
            <Boxes size={22} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-black leading-5">StockHub</span>
            <span className="block text-xs font-medium text-slate-500">Kigali City, Rwanda</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {menuItems.map((item) => (
            <NavItem key={item.to} item={item} />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="text-sm font-medium text-slate-600">{user?.username}</span>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            <LogOut size={17} aria-hidden="true" />
            Logout
          </button>
        </div>

        <button
          type="button"
          className="btn-secondary lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle menu"
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => (
              <NavItem key={item.to} item={item} onClick={() => setOpen(false)} />
            ))}
            <button type="button" className="btn-secondary justify-start" onClick={handleLogout}>
              <LogOut size={17} aria-hidden="true" />
              Logout
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
