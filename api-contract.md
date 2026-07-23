# API Contract

Base URL: `http://localhost:3001/api`  
Error shape: `{ "error": string, "details"?: unknown }`  
Auth: `Authorization: Bearer <jwt>` on all endpoints except health and login.

---

## Endpoint: Health

- **Method:** GET  
- **Path:** `/health`  
- **Auth:** none  
- **Purpose:** Liveness → `{ "ok": true }`

---

## Endpoint: Login

- **Method:** POST  
- **Path:** `/auth/login`  
- **Auth:** none  
- **Purpose:** Exchange email/password for JWT  

### Request

```json
{ "email": "alice@example.com", "password": "Password123!" }
```

### Response

```json
{
  "token": "<jwt>",
  "user": { "id": "...", "name": "...", "email": "...", "role": "Agent" }
}
```

### Error Responses

- `400` validation  
- `401` invalid email or password  

---

## Endpoint: Logout

- **Method:** POST  
- **Path:** `/auth/logout`  
- **Auth:** required  
- **Purpose:** Client should discard token; server returns `{ "ok": true }`  

---

## Endpoint: Current user

- **Method:** GET  
- **Path:** `/auth/me`  
- **Auth:** required  
- **Purpose:** Session bootstrap  

### Response

```json
{ "id": "...", "name": "...", "email": "...", "role": "Agent" }
```

---

## Endpoint: List users

- **Method:** GET  
- **Path:** `/users`  
- **Auth:** required  
- **Purpose:** Assignee picker (never returns `passwordHash`)  

### Response

```json
[{ "id": "user-alice", "name": "Alice Chen", "email": "alice@example.com", "role": "Agent" }]
```

---

## Endpoint: List tickets

- **Method:** GET  
- **Path:** `/tickets`  
- **Auth:** required  
- **Purpose:** List with search, filters, and sorting  

### Query

- `q` — optional; matches title or description  
- `status` — optional; Open | InProgress | Resolved | Closed | Cancelled  
- `priority` — optional; Low | Medium | High | Critical  
- `assignedToId` — optional user id, or `unassigned` for null assignee  
- `sortBy` — optional; `updatedAt` (default) | `createdAt` | `priority` | `status` | `title`  
- `sortOrder` — optional; `asc` | `desc` (default `desc`)  

### Response

Array of tickets (without nested comments) including `createdBy` and `assignedTo`.

### Error Responses

- `400` invalid filter/sort  
- `401` missing/invalid token  

---

## Endpoint: Create ticket

- **Method:** POST  
- **Path:** `/tickets`  
- **Auth:** required  
- **Purpose:** Create ticket (status defaults to Open; `createdById` = JWT user)  

### Request

```json
{
  "title": "string",
  "description": "string",
  "priority": "Low|Medium|High|Critical",
  "assignedToId": "string|null"
}
```

### Response

`201` ticket with relations.

### Validation Rules

- title, description required non-empty  
- priority enum  
- assignedToId if set must exist  
- creator taken from JWT (do not send `createdById`)  

### Error Responses

- `400` validation / unknown assignee  
- `401` unauthorized  

---

## Endpoint: Get ticket

- **Method:** GET  
- **Path:** `/tickets/:id`  
- **Auth:** required  
- **Purpose:** Detail + comments  

### Response

Ticket with `comments[]` ordered by `createdAt` asc.

### Error Responses

- `401` unauthorized  
- `404` not found  

---

## Endpoint: Update ticket fields

- **Method:** PATCH  
- **Path:** `/tickets/:id`  
- **Auth:** required  
- **Purpose:** Update title, description, priority, assignee (not status)  

### Request

```json
{
  "title": "string?",
  "description": "string?",
  "priority": "Low|Medium|High|Critical?",
  "assignedToId": "string|null?"
}
```

At least one field required.

### Error Responses

- `400` validation / unknown assignee  
- `401` unauthorized  
- `404` not found  

---

## Endpoint: Change status

- **Method:** POST  
- **Path:** `/tickets/:id/status`  
- **Auth:** required  
- **Purpose:** Enforce state machine transition  

### Request

```json
{ "status": "Open|InProgress|Resolved|Closed|Cancelled" }
```

### Validation Rules

Allowed transitions only:

- Open → InProgress, Cancelled  
- InProgress → Resolved, Cancelled  
- Resolved → Closed  
- Closed → (none)  
- Cancelled → (none)  

### Error Responses

- `400` invalid transition or same status  
- `401` unauthorized  
- `404` not found  

---

## Endpoint: Add comment

- **Method:** POST  
- **Path:** `/tickets/:id/comments`  
- **Auth:** required  
- **Purpose:** Append comment (`createdById` = JWT user)  

### Request

```json
{ "message": "string" }
```

### Response

`201` comment with `createdBy`.

### Error Responses

- `400` validation  
- `401` unauthorized  
- `404` ticket not found  
