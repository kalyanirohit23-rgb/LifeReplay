import { createApp } from "./app.js";
import { config } from "./config.js";
import { disconnect } from "./db.js";

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[lifereplay] backend listening on http://localhost:${config.port}`);
});

async function shutdown(signal: string) {
  console.log(`\n[lifereplay] received ${signal}, shutting down...`);
  server.close(async () => {
    await disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
