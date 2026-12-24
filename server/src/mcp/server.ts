import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Request, Response } from "express";
import { isAppError } from "../db/errors.js";
import {
  extractBearerToken,
  verifyTokenAndLoadUser,
  type AuthenticatedUser,
} from "../middleware/auth.js";
import { registerTwiggyMcpTools } from "./tools.js";

export function createUserScopedMcpServer(user: AuthenticatedUser): McpServer {
  const server = new McpServer({
    name: "twiggy-genie-mcp",
    version: "1.0.0",
  });
  registerTwiggyMcpTools(server, user);
  return server;
}

/**
 * Stateless Streamable HTTP MCP endpoint handler.
 *
 * Every request is authenticated independently via Bearer JWT, and a fresh
 * user-scoped McpServer + StreamableHTTPServerTransport is created per call,
 * guaranteeing strict per-user isolation with zero cross-session leakage.
 */
export async function handleMcpHttpRequest(req: Request, res: Response): Promise<void> {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  // Require Bearer JWT on all MCP operations
  let user: AuthenticatedUser;
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({
        jsonrpc: "2.0",
        error: {
          code: -32001,
          message: "Unauthorized: Missing Bearer authentication token.",
        },
        id: null,
      });
      return;
    }
    user = await verifyTokenAndLoadUser(token);
  } catch (err) {
    const status = isAppError(err) ? err.statusCode : 401;
    const message = err instanceof Error ? err.message : "Authentication failed.";
    res.status(status).json({
      jsonrpc: "2.0",
      error: { code: -32001, message },
      id: null,
    });
    return;
  }

  if (req.method === "GET" || req.method === "DELETE") {
    // Stateless Streamable HTTP server does not maintain long-lived GET SSE sessions
    res.status(405).json({
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "Method not allowed in stateless Streamable HTTP mode. Use POST /mcp.",
      },
      id: null,
    });
    return;
  }

  const server = createUserScopedMcpServer(user);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on("close", () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error("MCP request error:", err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal MCP server error.",
        },
        id: null,
      });
    }
  }
}
