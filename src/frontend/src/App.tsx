import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useTheme } from "./ThemeContext";
import ProtectedRoute from "./ProtectedRoute";
import TicketListPage from "./pages/TicketListPage";
import CreateTicketPage from "./pages/CreateTicketPage";
import TicketDetailPage from "./pages/TicketDetailPage";
import LoginPage from "./pages/LoginPage";

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className="button theme-toggle"
      onClick={toggleTheme}
      aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
    >
      {theme === "light" ? "Dark" : "Light"}
    </button>
  );
}

function AppSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  async function onLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <Link to="/" className="brand-name">
            Support Tickets
          </Link>
          <p className="brand-tag">Internal desk</p>
        </div>
      </div>

      <nav className="sidebar__nav" aria-label="Primary">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
          Board
        </NavLink>
        <NavLink
          to="/tickets/new"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          New ticket
        </NavLink>
      </nav>

      <div className="sidebar__footer">
        <div className="user-chip">
          <span className="user-chip__avatar" aria-hidden="true">
            {user.name.slice(0, 1)}
          </span>
          <div>
            <strong>{user.name}</strong>
            <span className="muted">{user.role}</span>
          </div>
        </div>
        <div className="sidebar__actions">
          <ThemeToggleButton />
          <button type="button" className="button" onClick={() => void onLogout()}>
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const isLoginRoute = location.pathname === "/login";
  const showAppChrome = !isLoginRoute || Boolean(user);

  return (
    <div className={showAppChrome ? "app-frame" : undefined}>
      {showAppChrome ? <AppSidebar /> : null}
      <div className={showAppChrome ? "workspace" : undefined}>
        {loading ? (
          <p className="muted loading-state">Loading…</p>
        ) : (
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<TicketListPage />} />
              <Route path="/tickets/new" element={<CreateTicketPage />} />
              <Route path="/tickets/:id" element={<TicketDetailPage />} />
            </Route>
            <Route
              path="*"
              element={<Navigate to={user ? "/" : "/login"} replace />}
            />
          </Routes>
        )}
      </div>
    </div>
  );
}
