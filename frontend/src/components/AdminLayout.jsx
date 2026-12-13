import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  ShieldCheck,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Search,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Platform overview", icon: LayoutGrid },
  { to: "/companies", label: "Organisation approvals", icon: ShieldCheck },
  { to: "/students", label: "Users & accounts", icon: Users },
  { to: "/analytics", label: "Analytics & charts", icon: BarChart3 },
  { to: "/settings", label: "Platform settings", icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = admin?.name
    ? admin.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "AD";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-logo">
            <div className="brand-icon">I</div>
            <span>InternHub</span>
          </div>

          <div className="sidebar-section-label">Workspace</div>
          <nav className="sidebar-nav">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div>
          <div className="help-box">
            <div className="help-box-icon">?</div>
            <div className="help-box-title">Need help?</div>
            <p className="help-box-text">
              Visit our help centre or contact support.
            </p>
            <a
              href="#support"
              onClick={(e) => e.preventDefault()}
              className="help-box-link"
            >
              Get support
            </a>
          </div>

          <button type="button" onClick={handleLogout} className="logout-btn">
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="global-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search internships, companies..."
              aria-label="Global search"
            />
            <span className="kbd-badge">⌘K</span>
          </div>

          <div className="topbar-right">
            <button type="button" aria-label="Notifications" className="icon-btn">
              <Bell size={19} />
            </button>

            <div className="flex-row gap-2">
              <div className="avatar-circle">{initials}</div>
              <div>
                <div className="text-sm font-semibold">
                  {admin?.name || "Platform Admin"}
                </div>
                <div className="text-xs text-muted">
                  {admin?.role || "Administrator"}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <div className="flex-row gap-2">
            <strong className="font-bold">InternHub</strong>
            <span>© 2026 InternHub. Built for better beginnings.</span>
          </div>
          <div className="flex-row gap-4">
            <a href="#privacy" onClick={(e) => e.preventDefault()}>
              Privacy
            </a>
            <a href="#help" onClick={(e) => e.preventDefault()}>
              Help centre
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}