export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type TicketStatus =
  | "Open"
  | "InProgress"
  | "Resolved"
  | "Closed"
  | "Cancelled";

export type TicketPriority = "Low" | "Medium" | "High" | "Critical";

export type Comment = {
  id: string;
  ticketId: string;
  message: string;
  createdById: string;
  createdAt: string;
  createdBy: User;
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedToId: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
  assignedTo: User | null;
  comments?: Comment[];
};

export type ApiError = {
  error: string;
  details?: unknown;
};

export class AuthError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthError";
  }
}

const API_BASE = "/api";
const TOKEN_KEY = "support-ticket-token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    setStoredToken(null);
    throw new AuthError(
      typeof data?.error === "string" ? data.error : "Authentication required"
    );
  }
  if (!res.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () =>
    request<{ ok: boolean }>("/auth/logout", {
      method: "POST",
    }),
  me: () => request<User>("/auth/me"),
  getUsers: () => request<User[]>("/users"),
  getTickets: (params?: {
    q?: string;
    status?: string;
    priority?: string;
    assignedToId?: string;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const search = new URLSearchParams();
    if (params?.q) search.set("q", params.q);
    if (params?.status) search.set("status", params.status);
    if (params?.priority) search.set("priority", params.priority);
    if (params?.assignedToId) search.set("assignedToId", params.assignedToId);
    if (params?.sortBy) search.set("sortBy", params.sortBy);
    if (params?.sortOrder) search.set("sortOrder", params.sortOrder);
    const qs = search.toString();
    return request<Ticket[]>(`/tickets${qs ? `?${qs}` : ""}`);
  },
  getTicket: (id: string) => request<Ticket>(`/tickets/${id}`),
  createTicket: (body: {
    title: string;
    description: string;
    priority: TicketPriority;
    assignedToId?: string | null;
  }) =>
    request<Ticket>("/tickets", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateTicket: (
    id: string,
    body: {
      title?: string;
      description?: string;
      priority?: TicketPriority;
      assignedToId?: string | null;
    }
  ) =>
    request<Ticket>(`/tickets/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  changeStatus: (id: string, status: TicketStatus) =>
    request<Ticket>(`/tickets/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }),
  addComment: (id: string, body: { message: string }) =>
    request<Comment>(`/tickets/${id}/comments`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Open: ["InProgress", "Cancelled"],
  InProgress: ["Resolved", "Cancelled"],
  Resolved: ["Closed"],
  Closed: [],
  Cancelled: [],
};

export const STATUS_LABELS: Record<TicketStatus, string> = {
  Open: "Open",
  InProgress: "In Progress",
  Resolved: "Resolved",
  Closed: "Closed",
  Cancelled: "Cancelled",
};
