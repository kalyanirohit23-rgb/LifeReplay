import type { NextFunction, Request, Response } from "express";
import type { ApiError } from "@lifereplay/shared";
import { HttpError } from "../utils/http.js";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    const body: ApiError = { error: err.code, message: err.message, details: err.details };
    res.status(err.status).json(body);
    return;
  }
  console.error("[unhandled error]", err);
  const body: ApiError = { error: "internal_error", message: "Something went wrong" };
  res.status(500).json(body);
}

export function notFoundHandler(_req: Request, res: Response): void {
  const body: ApiError = { error: "not_found", message: "Route not found" };
  res.status(404).json(body);
}
