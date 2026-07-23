import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/** Documented demo password for all seeded users (see README). */
export const DEMO_PASSWORD = "Password123!";

async function main() {
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const alice = await prisma.user.create({
    data: {
      id: "user-alice",
      name: "Alice Chen",
      email: "alice@example.com",
      role: "Agent",
      passwordHash,
    },
  });

  const bob = await prisma.user.create({
    data: {
      id: "user-bob",
      name: "Bob Martinez",
      email: "bob@example.com",
      role: "Agent",
      passwordHash,
    },
  });

  const cara = await prisma.user.create({
    data: {
      id: "user-cara",
      name: "Cara Nguyen",
      email: "cara@example.com",
      role: "Admin",
      passwordHash,
    },
  });

  const openTicket = await prisma.ticket.create({
    data: {
      id: "ticket-open-1",
      title: "Cannot reset password",
      description: "User reports the reset link expires immediately.",
      priority: "High",
      status: "Open",
      createdById: alice.id,
      assignedToId: bob.id,
    },
  });

  const inProgressTicket = await prisma.ticket.create({
    data: {
      id: "ticket-progress-1",
      title: "Dashboard charts not loading",
      description: "Charts spinner never resolves on the analytics page.",
      priority: "Medium",
      status: "InProgress",
      createdById: bob.id,
      assignedToId: alice.id,
    },
  });

  const resolvedTicket = await prisma.ticket.create({
    data: {
      id: "ticket-resolved-1",
      title: "Typo on login page",
      description: "Welcome message has a misspelled product name.",
      priority: "Low",
      status: "Resolved",
      createdById: cara.id,
      assignedToId: cara.id,
    },
  });

  await prisma.ticket.create({
    data: {
      id: "ticket-closed-1",
      title: "API rate limit documentation",
      description: "Docs should mention the 100 req/min limit.",
      priority: "Low",
      status: "Closed",
      createdById: alice.id,
      assignedToId: bob.id,
    },
  });

  await prisma.ticket.create({
    data: {
      id: "ticket-cancelled-1",
      title: "Duplicate billing inquiry",
      description: "Customer opened a second ticket for the same invoice.",
      priority: "Medium",
      status: "Cancelled",
      createdById: bob.id,
      assignedToId: null,
    },
  });

  await prisma.comment.createMany({
    data: [
      {
        ticketId: openTicket.id,
        message: "Asked user to clear cache and retry.",
        createdById: bob.id,
      },
      {
        ticketId: inProgressTicket.id,
        message: "Reproduced on staging; investigating chart data API.",
        createdById: alice.id,
      },
      {
        ticketId: resolvedTicket.id,
        message: "Fix deployed to production.",
        createdById: cara.id,
      },
    ],
  });

  console.log("Seed complete:", {
    users: [alice.name, bob.name, cara.name],
    demoPassword: DEMO_PASSWORD,
    tickets: 5,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
