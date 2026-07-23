import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthError, api, type TicketPriority, type User } from "../api";
import { useAuth } from "../AuthContext";

const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High", "Critical"];

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [assignedToId, setAssignedToId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getUsers();
        if (!cancelled) setUsers(list);
      } catch (err) {
        if (err instanceof AuthError) {
          await logout();
          navigate("/login", { replace: true });
          return;
        }
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load users");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [logout, navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const ticket = await api.createTicket({
        title,
        description,
        priority,
        assignedToId: assignedToId || null,
      });
      navigate(`/tickets/${ticket.id}`);
    } catch (err) {
      if (err instanceof AuthError) {
        await logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(err instanceof Error ? err.message : "Failed to create ticket");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page page--narrow">
      <header className="page-masthead">
        <div>
          <p className="eyebrow">Compose</p>
          <h1>Create ticket</h1>
          <p className="lede">Opens in Open status. You can assign someone now or later.</p>
        </div>
      </header>
      <section className="panel">
        {error && <div className="banner error">{error}</div>}
        <form className="stack-form" onSubmit={onSubmit}>
          <label>
            Title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Description
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <div className="form-grid">
            <label>
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Assignee
              <select
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? "Creating…" : "Create ticket"}
          </button>
        </form>
      </section>
    </div>
  );
}
