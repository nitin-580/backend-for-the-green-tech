import { NavLink, useNavigate } from "react-router-dom";
import { getStoredRole } from "../../app/utils";

type AppShellProps = {
  title: string;
  subtitle: string;
  actions?: JSX.Element | null;
  children: JSX.Element | JSX.Element[];
};

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const navigate = useNavigate();
  const role = getStoredRole();
  const navItems =
    role === "ADMIN"
      ? [
          { to: "/", label: "Dashboard" },
          { to: "/leaderboard", label: "Leaderboard" },
          { to: "/profile", label: "Profile" }
        ]
      : role === "COLLECTOR"
      ? [
          { to: "/", label: "Dashboard" },
          { to: "/leaderboard", label: "Leaderboard" },
          { to: "/history", label: "History" },
          { to: "/marketplace", label: "Marketplace" },
          { to: "/profile", label: "Profile" }
        ]
      : [
          { to: "/", label: "Dashboard" },
          { to: "/devices", label: "Submit Device" },
          { to: "/leaderboard", label: "Leaderboard" },
          { to: "/history", label: "History" },
          { to: "/profile", label: "Profile" }
        ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <span className="eyebrow">Device Punar.io</span>
          <h1>Device Punar.io</h1>
          <p>
            {role === "ADMIN"
              ? "Platform controls, users, transactions."
              : role === "COLLECTOR"
                ? "Pickups, verification, payouts."
                : "Submissions, rewards, history."}
          </p>
        </div>

        <nav className="nav-grid">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button className="secondary-button sidebar-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div>
            <span className="eyebrow">Live</span>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <div className="page-actions">{actions}</div>
        </header>

        <section className="page-body">{children}</section>
      </main>
    </div>
  );
}
