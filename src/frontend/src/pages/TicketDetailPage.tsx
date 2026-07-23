import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ALLOWED_TRANSITIONS,
  AuthError,
  STATUS_LABELS,
  api,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  type User,
} from "../api";
import { useAuth } from "../AuthContext";

const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High", "Critical"];

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [assignedToId, setAssignedToId] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleAuthFailure(err: unknown) {
    if (err instanceof AuthError) {
      await logout();
      navigate("/login", { replace: true });
      return true;
    }
    return false;
  }

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [data, userList] = await Promise.all([
        api.getTicket(id),
        api.getUsers(),
      ]);
      setTicket(data);
      setUsers(userList);
      setTitle(data.title);
      setDescription(data.description);
      setPriority(data.priority);
      setAssignedToId(data.assignedToId ?? "");
    } catch (err) {
      if (await handleAuthFailure(err)) return;
      setError(err instanceof Error ? err.message : "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateTicket(id, {
        title,
        description,
        priority,
        assignedToId: assignedToId || null,
      });
      setTicket(updated);
    } catch (err) {
      if (await handleAuthFailure(err)) return;
      setError(err instanceof Error ? err.message : "Failed to update ticket");
    } finally {
      setSaving(false);
    }
  }

  async function onStatusChange(next: TicketStatus) {
    if (!id) return;
    setStatusError(null);
    try {
      const updated = await api.changeStatus(id, next);
      setTicket(updated);
    } catch (err) {
      if (await handleAuthFailure(err)) return;
      setStatusError(
        err instanceof Error ? err.message : "Status change failed"
      );
    }
  }

  async function onAddComment(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setError(null);
    try {
      await api.addComment(id, { message: comment });
      setComment("");
      await load();
    } catch (err) {
      if (await handleAuthFailure(err)) return;
      setError(err instanceof Error ? err.message : "Failed to add comment");
    }
  }

  if (loading) return <p className="muted empty-state">Loading ticket…</p>;
  if (!ticket) {
    return (
      <div className="page">
        <section className="panel">
          <div className="banner error">{error ?? "Ticket not found"}</div>
          <Link to="/">Back to board</Link>
        </section>
      </div>
    );
  }

  const nextStatuses = ALLOWED_TRANSITIONS[ticket.status] ?? [];

  return (
    <div className="page">
      <header className="page-masthead">
        <div>
          <Link className="back-link" to="/">
            ← Board
          </Link>
          <h1>{ticket.title}</h1>
          <p className="lede">
            Created by {ticket.createdBy.name} ·{" "}
            <span className={`badge status-${ticket.status}`}>
              {STATUS_LABELS[ticket.status]}
            </span>
          </p>
        </div>
      </header>

      {error && <div className="banner error">{error}</div>}

      <div className="detail-grid">
        <section className="panel">
          <form className="stack-form" onSubmit={onSave}>
            <h2>Details</h2>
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
                rows={6}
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
            <button className="button primary" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>
        </section>

        <div className="detail-side">
          <section className="panel">
            <h2>Status</h2>
            <p className="status-current">
              Current: <strong>{STATUS_LABELS[ticket.status]}</strong>
            </p>
            {statusError && <div className="banner error">{statusError}</div>}
            {nextStatuses.length === 0 ? (
              <p className="muted">
                This status is terminal. No further transitions are allowed.
              </p>
            ) : (
              <div className="button-row">
                {nextStatuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="button"
                    onClick={() => void onStatusChange(s)}
                  >
                    Move to {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="panel">
            <h2>Comments</h2>
            <ul className="comment-list">
              {(ticket.comments ?? []).length === 0 && (
                <li className="muted">No comments yet.</li>
              )}
              {(ticket.comments ?? []).map((c) => (
                <li key={c.id}>
                  <div className="comment-meta">
                    <strong>{c.createdBy.name}</strong>
                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <p>{c.message}</p>
                </li>
              ))}
            </ul>
            <form className="stack-form" onSubmit={onAddComment}>
              <label>
                Add comment
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </label>
              <button className="button" type="submit">
                Post comment
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
