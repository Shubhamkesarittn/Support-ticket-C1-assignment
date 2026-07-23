export const TICKET_STATUSES = [
  "Open",
  "InProgress",
  "Resolved",
  "Closed",
  "Cancelled",
] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Critical",
] as const;

export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

/** Allowed next statuses for each current status (Core state machine). */
export const ALLOWED_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> = {
  Open: ["InProgress", "Cancelled"],
  InProgress: ["Resolved", "Cancelled"],
  Resolved: ["Closed"],
  Closed: [],
  Cancelled: [],
};

export function isTicketStatus(value: string): value is TicketStatus {
  return (TICKET_STATUSES as readonly string[]).includes(value);
}

export function getAllowedTransitions(from: TicketStatus): readonly TicketStatus[] {
  return ALLOWED_TRANSITIONS[from];
}

export function canTransition(from: TicketStatus, to: TicketStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertValidTransition(
  from: TicketStatus,
  to: TicketStatus
): { ok: true } | { ok: false; error: string } {
  if (from === to) {
    return {
      ok: false,
      error: `Ticket is already ${from}. No status change needed.`,
    };
  }
  if (!canTransition(from, to)) {
    const allowed = ALLOWED_TRANSITIONS[from];
    const allowedText =
      allowed.length === 0
        ? `${from} is a terminal status and cannot be changed`
        : `Allowed from ${from}: ${allowed.join(", ")}`;
    return {
      ok: false,
      error: `Invalid status transition: ${from} → ${to}. ${allowedText}.`,
    };
  }
  return { ok: true };
}
