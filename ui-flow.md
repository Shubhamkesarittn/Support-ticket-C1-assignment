# UI Flow

## Auth

1. Unauthenticated users hitting protected routes → redirect `/login`.
2. Login form → `POST /api/auth/login` → store JWT → navigate `/`.
3. App boot: if token present → `GET /api/auth/me`; on 401 clear token.
4. Header shows name/role + **Log out** (clears token → `/login`).
5. API 401 on any call clears token and redirects to login.

## List tickets (`/`) — protected

1. Fetch users (assignee filter) + tickets.
2. Filters: keyword, status, priority, assignee (incl. Unassigned).
3. Sort: field + order → Apply.
4. Click title → detail; New ticket → create form.

## Create ticket (`/tickets/new`) — protected

1. Fill title, description, priority, optional assignee.
2. Submit → `POST /api/tickets` (creator = JWT user).
3. Success → detail; failure → error banner.

## Ticket detail (`/tickets/:id`) — protected

1. Load ticket + users.
2. Edit fields → Save.
3. Status buttons = allowed next statuses only.
4. Comments: author = JWT user.

## Error states

- Login failure
- Session expired (401)
- Validation / invalid transition
- Not found
