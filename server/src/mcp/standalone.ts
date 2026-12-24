import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "../config/env.js";
import { handleMcpHttpRequest } from "./server.js";

/**
 * Standalone Twiggy MCP Server entrypoint (for deploying MCP as its own Render service).
 * Also mounted directly on /mcp in the main Commerce API server for unified deployment.
 */
const app = express();
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: true,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "Mcp-Session-Id", "Last-Event-ID"],
    exposedHeaders: ["Mcp-Session-Id"],
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "twiggy-genie-mcp",
    transport: "streamable-http",
    endpoint: "/mcp",
    tools: [
      "search_restaurants",
      "get_menu",
      "add_to_cart",
      "view_cart",
      "preview_order",
      "place_order",
      "track_order",
      "cancel_order",
    ],
    timestamp: new Date().toISOString(),
  });
});

app.all("/mcp", (req, res) => {
  void handleMcpHttpRequest(req, res);
});

app.listen(env.MCP_PORT, () => {
  console.log(`Twiggy MCP Server listening on http://localhost:${env.MCP_PORT}/mcp`);
});
