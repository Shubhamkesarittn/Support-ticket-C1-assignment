import { z } from "zod";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "./statusMachine.js";

export const createTicketSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  priority: z.enum(TICKET_PRIORITIES),
  assignedToId: z.string().min(1).nullable().optional(),
});

export const updateTicketSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").optional(),
    description: z.string().trim().min(1, "Description cannot be empty").optional(),
    priority: z.enum(TICKET_PRIORITIES).optional(),
    assignedToId: z.string().min(1).nullable().optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.priority !== undefined ||
      data.assignedToId !== undefined,
    { message: "At least one field must be provided" }
  );

export const statusTransitionSchema = z.object({
  status: z.enum(TICKET_STATUSES),
});

export const createCommentSchema = z.object({
  message: z.string().trim().min(1, "Message is required"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const SORT_FIELDS = [
  "updatedAt",
  "createdAt",
  "priority",
  "status",
  "title",
] as const;

export const ticketListQuerySchema = z
  .object({
    q: z.string().optional().default(""),
    status: z.string().optional().default(""),
    priority: z.string().optional().default(""),
    assignedToId: z.string().optional().default(""),
    sortBy: z.enum(SORT_FIELDS).optional().default("updatedAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  })
  .superRefine((data, ctx) => {
    if (data.status && !(TICKET_STATUSES as readonly string[]).includes(data.status)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid status filter: ${data.status}`,
        path: ["status"],
      });
    }
    if (
      data.priority &&
      !(TICKET_PRIORITIES as readonly string[]).includes(data.priority)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid priority filter: ${data.priority}`,
        path: ["priority"],
      });
    }
  });
