import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../errors.js";
import { verifyToken, type AuthUser } from "../auth.js";

export type AuthenticatedRequest = Request & {
  user: AuthUser;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new HttpError(401, "Authentication required");
    }
    const token = header.slice("Bearer ".length).trim();
    if (!token) {
      throw new HttpError(401, "Authentication required");
    }

    const payload = verifyToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
    next();
  } catch (err) {
    if (err instanceof HttpError) {
      return next(err);
    }
    return next(new HttpError(401, "Invalid or expired token"));
  }
}
