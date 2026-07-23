import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { beforeAll, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createApp } from "../../src/backend/src/app.js";
import {
  ALLOWED_TRANSITIONS,
  TICKET_STATUSES,
  type TicketStatus,
} from "../../src/backend/src/statusMachine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, "../../.env") });
config({ path: path.resolve(__dirname, "../../src/backend/.env") });

process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? "file:../../../database/dev.db";
process.env.JWT_SECRET =
  process.env.JWT_SECRET ?? "dev-only-change-me-support-ticket";

const prisma = new PrismaClient();
const app = createApp();

const TEST_PASSWORD = "Password123!";

async function ensureAuthUser() {
  const existing = await prisma.user.findUnique({
    where: { email: "alice@example.com" },
  });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
  return prisma.user.create({
    data: {
      id: "user-alice",
      name: "Alice Chen",
      email: "alice@example.com",
      role: "Agent",
      passwordHash,
    },
  });
}

async function loginAsAlice() {
  await ensureAuthUser();
  const res = await request(app).post("/api/auth/login").send({
    email: "alice@example.com",
    password: TEST_PASSWORD,
  });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeTruthy();
  return res.body.token as string;
}

function auth(token: string) {
  return { Authorization: `Bearer ${token}` };
}

async function createTicketWithStatus(status: TicketStatus, token: string) {
  const user = await ensureAuthUser();
  return prisma.ticket.create({
    data: {
      title: `State machine ${status}`,
      description: "Integration test ticket",
      priority: "Medium",
      status,
      createdById: user.id,
    },
  });
}

describe("Auth", () => {
  beforeAll(async () => {
    await prisma.$connect();
    await ensureAuthUser();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("logs in with valid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: TEST_PASSWORD,
    });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("alice@example.com");
    expect(res.body.token).toBeTypeOf("string");
  });

  it("rejects bad password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "alice@example.com",
      password: "wrong-password",
    });
    expect(res.status).toBe(401);
  });

  it("rejects unauthenticated ticket list", async () => {
    const res = await request(app).get("/api/tickets");
    expect(res.status).toBe(401);
  });
});

describe("Ticket status state machine", () => {
  let token: string;

  beforeAll(async () => {
    await prisma.$connect();
    token = await loginAsAlice();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("allows every valid transition", async () => {
    for (const from of TICKET_STATUSES) {
      const allowed = ALLOWED_TRANSITIONS[from];
      for (const to of allowed) {
        const ticket = await createTicketWithStatus(from, token);
        const res = await request(app)
          .post(`/api/tickets/${ticket.id}/status`)
          .set(auth(token))
          .send({ status: to });

        expect(res.status, `${from} → ${to}`).toBe(200);
        expect(res.body.status).toBe(to);
      }
    }
  });

  it("rejects invalid transitions", async () => {
    const invalidCases: Array<[TicketStatus, TicketStatus]> = [
      ["Open", "Resolved"],
      ["Open", "Closed"],
      ["InProgress", "Open"],
      ["InProgress", "Closed"],
      ["Resolved", "Open"],
      ["Resolved", "InProgress"],
      ["Resolved", "Cancelled"],
      ["Closed", "Open"],
      ["Closed", "InProgress"],
      ["Cancelled", "Open"],
      ["Cancelled", "InProgress"],
    ];

    for (const [from, to] of invalidCases) {
      const ticket = await createTicketWithStatus(from, token);
      const res = await request(app)
        .post(`/api/tickets/${ticket.id}/status`)
        .set(auth(token))
        .send({ status: to });

      expect(res.status, `${from} → ${to}`).toBe(400);
      expect(res.body.error).toMatch(/Invalid status transition/i);
    }
  });

  it("rejects transitioning to the same status", async () => {
    const ticket = await createTicketWithStatus("Open", token);
    const res = await request(app)
      .post(`/api/tickets/${ticket.id}/status`)
      .set(auth(token))
      .send({ status: "Open" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already Open/i);
  });

  it("rejects create ticket without required title", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .set(auth(token))
      .send({
        description: "Missing title",
        priority: "Low",
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("creates ticket with creator from JWT", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .set(auth(token))
      .send({
        title: "Auth-created ticket",
        description: "Creator should be Alice",
        priority: "High",
      });

    expect(res.status).toBe(201);
    expect(res.body.createdBy.email).toBe("alice@example.com");
  });
});

describe("Ticket filters and sorting", () => {
  let token: string;
  let bobId: string;

  beforeAll(async () => {
    await prisma.$connect();
    token = await loginAsAlice();
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
    const bob = await prisma.user.upsert({
      where: { email: "bob@example.com" },
      update: {},
      create: {
        id: "user-bob",
        name: "Bob Martinez",
        email: "bob@example.com",
        role: "Agent",
        passwordHash,
      },
    });
    bobId = bob.id;

    const alice = await ensureAuthUser();
    await prisma.ticket.createMany({
      data: [
        {
          id: "filter-high-bob",
          title: "AAA filter high",
          description: "filter fixture",
          priority: "High",
          status: "Open",
          createdById: alice.id,
          assignedToId: bobId,
        },
        {
          id: "filter-low-unassigned",
          title: "ZZZ filter low",
          description: "filter fixture",
          priority: "Low",
          status: "Open",
          createdById: alice.id,
          assignedToId: null,
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.ticket.deleteMany({
      where: { id: { in: ["filter-high-bob", "filter-low-unassigned"] } },
    });
    await prisma.$disconnect();
  });

  it("filters by priority", async () => {
    const res = await request(app)
      .get("/api/tickets?priority=High")
      .set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((t: { priority: string }) => t.priority === "High")).toBe(
      true
    );
  });

  it("filters by assignee and unassigned", async () => {
    const assigned = await request(app)
      .get(`/api/tickets?assignedToId=${bobId}`)
      .set(auth(token));
    expect(assigned.status).toBe(200);
    expect(
      assigned.body.every(
        (t: { assignedToId: string | null }) => t.assignedToId === bobId
      )
    ).toBe(true);

    const unassigned = await request(app)
      .get("/api/tickets?assignedToId=unassigned")
      .set(auth(token));
    expect(unassigned.status).toBe(200);
    expect(
      unassigned.body.every(
        (t: { assignedToId: string | null }) => t.assignedToId === null
      )
    ).toBe(true);
  });

  it("sorts by title ascending", async () => {
    const res = await request(app)
      .get("/api/tickets?q=filter%20fixture&sortBy=title&sortOrder=asc")
      .set(auth(token));
    expect(res.status).toBe(200);
    const titles = res.body.map((t: { title: string }) => t.title);
    const sorted = [...titles].sort((a, b) => a.localeCompare(b));
    expect(titles).toEqual(sorted);
  });
});
