import { createApp } from "./app.js";
import { env, isGeminiConfigured } from "./config/env.js";
import { disconnectPrisma } from "./db/prisma.js";
import {
  startOrderLifecycleSimulator,
  stopOrderLifecycleSimulator,
} from "./services/order.service.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Twiggy Genie API listening on http://localhost:${env.PORT}`);
  console.log(`MCP Streamable HTTP endpoint: http://localhost:${env.PORT}/mcp`);
  console.log(
    `AI Agent mode: ${isGeminiConfigured() ? `Google Gemini (${env.GEMINI_MODEL})` : "deterministic fallback (set GEMINI_API_KEY for Gemini)"}`
  );
  startOrderLifecycleSimulator();
});

const shutdown = async () => {
  console.log("Shutting down Twiggy Genie API...");
  stopOrderLifecycleSimulator();
  server.close();
  await disconnectPrisma();
  process.exit(0);
};

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
