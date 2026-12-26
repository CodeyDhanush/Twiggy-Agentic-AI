import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { handleMcpHttpRequest } from "./mcp/server.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { authRouter } from "./routes/auth.routes.js";
import { cartRouter } from "./routes/cart.routes.js";
import { chatRouter } from "./routes/chat.routes.js";
import { conversationRouter } from "./routes/conversation.routes.js";
import { evalRouter } from "./routes/eval.routes.js";
import { groupRouter } from "./routes/group.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { orderRouter } from "./routes/order.routes.js";
import { restaurantRouter } from "./routes/restaurant.routes.js";
import { ttsRouter } from "./routes/tts.routes.js";

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (
          env.corsOrigins.includes(origin) ||
          env.corsOrigins.includes("*") ||
          env.NODE_ENV !== "production"
        ) {
          return cb(null, true);
        }
        return cb(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization", "Mcp-Session-Id", "Last-Event-ID"],
      exposedHeaders: ["Mcp-Session-Id"],
    })
  );
  app.use(express.json({ limit: "2mb" }));
  if (env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  // Health endpoints
  app.use("/health", healthRouter);
  app.use("/api/health", healthRouter);

  // Commerce API routes
  app.use("/api/auth", authRouter);
  app.use("/api/eval", evalRouter);
  app.use("/api/restaurants", restaurantRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/orders", orderRouter);
  app.use("/api/chat", chatRouter);
  app.use("/api/conversations", conversationRouter);
  app.use("/api/groups", groupRouter);
  app.use("/api/tts", ttsRouter);

  // Official MCP Streamable HTTP endpoint (authenticated via Bearer JWT)
  app.all("/mcp", (req, res) => {
    void handleMcpHttpRequest(req, res);
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
