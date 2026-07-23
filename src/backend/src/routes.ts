import { Router } from "express";
import { prisma } from "./prisma.js";
import { HttpError } from "./errors.js";
import {
  signToken,
  toPublicUser,
  verifyPassword,
} from "./auth.js";
import { requireAuth } from "./middleware/requireAuth.js";
import {
  assertValidTransition,
  isTicketStatus,
  type TicketStatus,
} from "./statusMachine.js";
import {
  createCommentSchema,
  createTicketSchema,
  loginSchema,
  statusTransitionSchema,
  ticketListQuerySchema,
  updateTicketSchema,
} from "./validation.js";

export const apiRouter = Router();

const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

const ticketInclude = {
  createdBy: { select: userPublicSelect },
  assignedTo: { select: userPublicSelect },
  comments: {
    include: {
      createdBy: { select: userPublicSelect },
    },
    orderBy: { createdAt: "asc" as const },
  },
};

apiRouter.post("/auth/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    const ok = await verifyPassword(body.password, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, "Invalid email or password");
    }

    const publicUser = toPublicUser(user);
    const token = signToken(publicUser);
    res.json({ token, user: publicUser });
  } catch (err) {
    next(err);
  }
});

apiRouter.post("/auth/logout", requireAuth, async (_req, res, next) => {
  try {
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/auth/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: userPublicSelect,
    });
    if (!user) {
      throw new HttpError(401, "User no longer exists");
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/users", requireAuth, async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: userPublicSelect,
      orderBy: { name: "asc" },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/tickets", requireAuth, async (req, res, next) => {
  try {
    const raw = {
      q: typeof req.query.q === "string" ? req.query.q.trim() : "",
      status: typeof req.query.status === "string" ? req.query.status.trim() : "",
      priority:
        typeof req.query.priority === "string" ? req.query.priority.trim() : "",
      assignedToId:
        typeof req.query.assignedToId === "string"
          ? req.query.assignedToId.trim()
          : "",
      sortBy:
        typeof req.query.sortBy === "string" ? req.query.sortBy.trim() : undefined,
      sortOrder:
        typeof req.query.sortOrder === "string"
          ? req.query.sortOrder.trim()
          : undefined,
    };

    const parsed = ticketListQuerySchema.safeParse(raw);
    if (!parsed.success) {
      throw new HttpError(400, "Invalid list query parameters", parsed.error.flatten());
    }

    const { q, status, priority, assignedToId, sortBy, sortOrder } = parsed.data;

    if (status && !isTicketStatus(status)) {
      throw new HttpError(400, `Invalid status filter: ${status}`);
    }

    let assigneeFilter: { assignedToId: string | null } | Record<string, never> =
      {};
    if (assignedToId === "unassigned") {
      assigneeFilter = { assignedToId: null };
    } else if (assignedToId) {
      assigneeFilter = { assignedToId };
    }

    const tickets = await prisma.ticket.findMany({
      where: {
        AND: [
          status ? { status } : {},
          priority ? { priority } : {},
          assigneeFilter,
          q
            ? {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              }
            : {},
        ],
      },
      include: {
        createdBy: { select: userPublicSelect },
        assignedTo: { select: userPublicSelect },
      },
      orderBy: { [sortBy]: sortOrder },
    });

    res.json(tickets);
  } catch (err) {
    next(err);
  }
});

apiRouter.post("/tickets", requireAuth, async (req, res, next) => {
  try {
    const body = createTicketSchema.parse(req.body);
    const createdById = req.user!.id;

    if (body.assignedToId) {
      const assignee = await prisma.user.findUnique({
        where: { id: body.assignedToId },
      });
      if (!assignee) {
        throw new HttpError(400, "assignedToId does not match a known user");
      }
    }

    const ticket = await prisma.ticket.create({
      data: {
        title: body.title,
        description: body.description,
        priority: body.priority,
        status: "Open",
        createdById,
        assignedToId: body.assignedToId ?? null,
      },
      include: ticketInclude,
    });

    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/tickets/:id", requireAuth, async (req, res, next) => {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: req.params.id },
      include: ticketInclude,
    });
    if (!ticket) {
      throw new HttpError(404, "Ticket not found");
    }
    res.json(ticket);
  } catch (err) {
    next(err);
  }
});

apiRouter.patch("/tickets/:id", requireAuth, async (req, res, next) => {
  try {
    const body = updateTicketSchema.parse(req.body);

    const existing = await prisma.ticket.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      throw new HttpError(404, "Ticket not found");
    }

    if (body.assignedToId) {
      const assignee = await prisma.user.findUnique({
        where: { id: body.assignedToId },
      });
      if (!assignee) {
        throw new HttpError(400, "assignedToId does not match a known user");
      }
    }

    const ticket = await prisma.ticket.update({
      where: { id: req.params.id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.description !== undefined
          ? { description: body.description }
          : {}),
        ...(body.priority !== undefined ? { priority: body.priority } : {}),
        ...(body.assignedToId !== undefined
          ? { assignedToId: body.assignedToId }
          : {}),
      },
      include: ticketInclude,
    });

    res.json(ticket);
  } catch (err) {
    next(err);
  }
});

apiRouter.post("/tickets/:id/status", requireAuth, async (req, res, next) => {
  try {
    const body = statusTransitionSchema.parse(req.body);

    const existing = await prisma.ticket.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      throw new HttpError(404, "Ticket not found");
    }

    if (!isTicketStatus(existing.status)) {
      throw new HttpError(
        500,
        `Ticket has unexpected status value: ${existing.status}`
      );
    }

    const result = assertValidTransition(
      existing.status as TicketStatus,
      body.status
    );
    if (!result.ok) {
      throw new HttpError(400, result.error);
    }

    const ticket = await prisma.ticket.update({
      where: { id: req.params.id },
      data: { status: body.status },
      include: ticketInclude,
    });

    res.json(ticket);
  } catch (err) {
    next(err);
  }
});

apiRouter.post("/tickets/:id/comments", requireAuth, async (req, res, next) => {
  try {
    const body = createCommentSchema.parse(req.body);
    const createdById = req.user!.id;

    const ticket = await prisma.ticket.findUnique({
      where: { id: req.params.id },
    });
    if (!ticket) {
      throw new HttpError(404, "Ticket not found");
    }

    const comment = await prisma.comment.create({
      data: {
        ticketId: req.params.id,
        message: body.message,
        createdById,
      },
      include: {
        createdBy: { select: userPublicSelect },
      },
    });

    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
});
