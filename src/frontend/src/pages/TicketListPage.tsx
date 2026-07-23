import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AuthError,
  STATUS_LABELS,
  api,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  type User,
} from "../api";
import { useAuth } from "../AuthContext";

const STATUS_FILTERS: Array<TicketStatus | ""> = [
  "",
  "Open",
  "InProgress",
  "Resolved",
  "Closed",
  "Cancelled",
];

const PRIORITY_FILTERS: Array<TicketPriority | ""> = [
  "",
  "Low",
  "Medium",
  "High",
  "Critical",
];

const SORT_FIELDS = [
  { value: "updatedAt", label: "Updated" },
  { value: "createdAt", label: "Created" },
  { value: "priority", label: "Priority" },
  { value: "status", label: "Status" },
  { value: "title", label: "Title" },
] as const;

export default function TicketListPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [priority, setPriority] = useState<TicketPriority | "">("");
  const [assignedToId, setAssignedToId] = useState("");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function handleAuthFailure(err: unknown) {
    if (err instanceof AuthError) {
      await logout();
      navigate("/login", { replace: true });
      return true;
    }
    return false;
  }

  async function load(overrides?: {
    q?: string;
    status?: TicketStatus | "";
    priority?: TicketPriority | "";
    assignedToId?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }) {
    setLoading(true);
    setError(null);
    const next = {
      q: overrides?.q ?? q,
      status: overrides?.status ?? status,
      priority: overrides?.priority ?? priority,
      assignedToId: overrides?.assignedToId ?? assignedToId,
      sortBy: overrides?.sortBy ?? sortBy,
      sortOrder: overrides?.sortOrder ?? sortOrder,
    };
    try {
      const data = await api.getTickets({
        q: next.q || undefined,
        status: next.status || undefined,
        priority: next.priority || undefined,
        assignedToId: next.assignedToId || undefined,
        sortBy: next.sortBy,
        sortOrder: next.sortOrder,
      });
      setTickets(data);
    } catch (err) {
      if (await handleAuthFailure(err)) return;
      setError(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.getUsers();
        if (!cancelled) setUsers(list);
      } catch (err) {
        if (await handleAuthFailure(err)) return;
      }
      if (!cancelled) await load();
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void load();
  }

  return (
    <div className="page">
      <header className="page-masthead">
        <div>
          <p className="eyebrow">Ticket board</p>
          <h1>Active work</h1>
          <p className="lede">
            Search, filter, and open tickets. Status changes stay on the detail
            view.
          </p>
        </div>
        <Link className="button primary" to="/tickets/new">
          New ticket
        </Link>
      </header>

      <form className="filters" onSubmit={onSubmit}>
        <input
          type="search"
          placeholder="Search title or description"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Keyword search"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as TicketStatus | "")}
          aria-label="Status filter"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s || "all-status"} value={s}>
              {s ? STATUS_LABELS[s] : "All status"}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TicketPriority | "")}
          aria-label="Priority filter"
        >
          {PRIORITY_FILTERS.map((p) => (
            <option key={p || "all-priority"} value={p}>
              {p || "All priorities"}
            </option>
          ))}
        </select>
        <select
          value={assignedToId}
          onChange={(e) => setAssignedToId(e.target.value)}
          aria-label="Assignee filter"
        >
          <option value="">All assignees</option>
          <option value="unassigned">Unassigned</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort field"
        >
          {SORT_FIELDS.map((f) => (
            <option key={f.value} value={f.value}>
              Sort: {f.label}
            </option>
          ))}
        </select>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
          aria-label="Sort order"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
        <button type="submit" className="button">
          Apply
        </button>
      </form>

      {error && <div className="banner error">{error}</div>}

      <section className="board" aria-live="polite">
        {loading ? (
          <p className="muted empty-state">Loading tickets…</p>
        ) : tickets.length === 0 ? (
          <p className="muted empty-state">No tickets match your filters.</p>
        ) : (
          <div className="ticket-grid">
            {tickets.map((t) => (
              <article
                key={t.id}
                className={`ticket-card status-edge-${t.status}`}
              >
                <Link className="ticket-card__title" to={`/tickets/${t.id}`}>
                  {t.title}
                </Link>
                <div className="ticket-card__badges">
                  <span className={`badge status-${t.status}`}>
                    {STATUS_LABELS[t.status]}
                  </span>
                  <span className="badge priority">{t.priority}</span>
                </div>
                <div className="ticket-card__meta">
                  <span>
                    <span className="meta-label">Assignee</span>
                    <strong>{t.assignedTo?.name ?? "Unassigned"}</strong>
                  </span>
                  <span>
                    <span className="meta-label">Updated</span>
                    {new Date(t.updatedAt).toLocaleString()}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
