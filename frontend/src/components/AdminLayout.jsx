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
      {/* Left Sidebar */}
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
            <div style={{ fontSize: "0.85rem", fontWeight: 700 }}>
              Need help?
            </div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                margin: "0.2rem 0 0.5rem",
              }}
            >
              Visit our help centre or contact support.
            </p>
            <a
              href="#support"
              onClick={(e) => e.preventDefault()}
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "var(--primary)",
              }}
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

      {/* Main Content Wrapper */}
      <div className="main-area">
        {/* Top Header */}
        <header className="topbar">
          <div className="global-search">
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search internships, companies..."
              aria-label="Global search"
            />
            <span className="kbd-badge">⌘K</span>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              aria-label="Notifications"
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "var(--text-secondary)",
                display: "flex",
              }}
            >
              <Bell size={19} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <div className="avatar-circle">{initials}</div>
              <div>
                <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                  {admin?.name || "Platform Admin"}
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  {admin?.role || "Administrator"}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Active Page Renders Here */}
        <main className="page-content">
          <Outlet />
        </main>

        {/* Bottom Footer */}
        <footer className="app-footer">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <strong style={{ color: "var(--text-primary)" }}>InternHub</strong>
            <span>© 2026 InternHub. Built for better beginnings.</span>
          </div>
          <div style={{ display: "flex", gap: "1.25rem" }}>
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