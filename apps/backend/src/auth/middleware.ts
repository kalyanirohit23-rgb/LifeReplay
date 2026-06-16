import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "./jwt.js";
import { unauthorized } from "../utils/http.js";

// Requires a valid bearer token; attaches the decoded payload to req.auth.
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(unauthorized());
    return;
  }
  try {
    req.auth = verifyToken(header.slice("Bearer ".length));
    next();
  } catch {
    next(unauthorized("Invalid or expired token"));
  }
}

export function currentUserId(req: Request): string {
  if (!req.auth) throw unauthorized();
  return req.auth.sub;
}
