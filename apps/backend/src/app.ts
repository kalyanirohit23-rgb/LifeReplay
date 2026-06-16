import express, { type Express } from "express";
import cors from "cors";
import { config } from "./config.js";
import { authRouter } from "./auth/routes.js";
import { memoriesRouter } from "./memories/routes.js";
import { mediaUploadRouter, mediaServeRouter } from "./media/routes.js";
import { spacesRouter } from "./spaces/routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: config.corsOrigins.length === 1 && config.corsOrigins[0] === "*"
        ? true
        : config.corsOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "5mb" }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "lifereplay-backend", version: "0.1.0" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/spaces", spacesRouter);
  app.use("/api/memories", memoriesRouter);
  app.use("/api", mediaUploadRouter);
  // Served at root so media URLs are /media/*.
  app.use(mediaServeRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
