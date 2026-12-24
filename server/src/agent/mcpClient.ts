import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { verifyTokenAndLoadUser } from "../middleware/auth.js";
import { createUserScopedMcpServer } from "../mcp/server.js";

export interface McpToolCallTrace {
  tool: string;
  args: Record<string, unknown>;
  result: unknown;
  isError: boolean;
  latencyMs: number;
}

export interface ConnectedMcpSession {
  client: Client;
  callTool: (name: string, args: Record<string, unknown>) => Promise<McpToolCallTrace>;
  listToolNames: () => Promise<string[]>;
  close: () => Promise<void>;
}

/**
 * Connects Genie to the exact same Twiggy MCP Server using the official MCP SDK Client.
 *
 * - If `mcpUrl` is provided, connects over real Streamable HTTP with Bearer JWT.
 * - Otherwise uses official MCP SDK InMemoryTransport with the SAME Bearer-verified
 *   createUserScopedMcpServer(user) — zero bypass, identical tool handlers & schemas!
 */
export async function connectUserMcpSession(params: {
  bearerToken: string;
  mcpUrl?: string;
}): Promise<ConnectedMcpSession> {
  const client = new Client({
    name: "twiggy-genie-agent",
    version: "1.0.0",
  });

  let cleanup: () => Promise<void>;

  if (params.mcpUrl) {
    const transport = new StreamableHTTPClientTransport(new URL(params.mcpUrl), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${params.bearerToken}`,
        },
      },
    });
    await client.connect(transport);
    cleanup = async () => {
      await client.close();
      await transport.close();
    };
  } else {
    // Authenticate Bearer JWT identically to /mcp HTTP endpoint
    const user = await verifyTokenAndLoadUser(params.bearerToken);
    const mcpServer = createUserScopedMcpServer(user);
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await mcpServer.connect(serverTransport);
    await client.connect(clientTransport);
    cleanup = async () => {
      await client.close();
      await mcpServer.close();
    };
  }

  return {
    client,
    async listToolNames() {
      const res = await client.listTools();
      return res.tools.map((t) => t.name);
    },
    async callTool(name: string, args: Record<string, unknown>): Promise<McpToolCallTrace> {
      const start = Date.now();
      const raw = await client.callTool({ name, arguments: args });
      const latencyMs = Date.now() - start;

      const contentArr = Array.isArray(raw.content) ? raw.content : [];
      const textBlock = contentArr.find(
        (c): c is { type: "text"; text: string } =>
          typeof c === "object" && c !== null && "type" in c && c.type === "text"
      );

      let parsed: unknown = textBlock?.text ?? raw;
      if (textBlock?.text) {
        try {
          parsed = JSON.parse(textBlock.text);
        } catch {
          parsed = textBlock.text;
        }
      }

      return {
        tool: name,
        args,
        result: parsed,
        isError: Boolean(raw.isError),
        latencyMs,
      };
    },
    close: cleanup,
  };
}
