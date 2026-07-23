import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useTheme } from "../ThemeContext";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState("alice@example.com");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-layout">
        <section className="login-hero" aria-hidden="false">
          <span className="brand-mark brand-mark--lg" aria-hidden="true" />
          <p className="eyebrow">Support desk</p>
          <h1>Support Tickets</h1>
          <p className="lede">
            Track work from open to closed with a clear status lifecycle.
          </p>
        </section>

        <section className="panel login-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Welcome back</p>
              <h2>Sign in</h2>
            </div>
            <button
              type="button"
              className="button theme-toggle"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Switch to dark theme"
                  : "Switch to light theme"
              }
            >
              {theme === "light" ? "Dark" : "Light"}
            </button>
          </div>
          <p className="muted demo-hint">
            Demo: alice@example.com · bob@example.com · cara@example.com —
            password <code>Password123!</code>
          </p>
          {error && <div className="banner error">{error}</div>}
          <form className="stack-form" onSubmit={onSubmit}>
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button
              className="button primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
