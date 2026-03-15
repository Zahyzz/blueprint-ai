#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadProjectData } from "./data-loader.js";

const projectDir = process.env.BLUEPRINT_PROJECT_DIR || "./.blueprint";
const data = loadProjectData(projectDir);

const server = new McpServer({
  name: "blueprint",
  version: "1.0.0",
});

// Resources
server.resource("architecture", "blueprint://architecture", async () => ({
  contents: [
    {
      uri: "blueprint://architecture",
      mimeType: "text/markdown",
      text: data.architecture,
    },
  ],
}));

server.resource("decisions", "blueprint://decisions", async () => ({
  contents: [
    {
      uri: "blueprint://decisions",
      mimeType: "text/markdown",
      text: data.decisions,
    },
  ],
}));

server.resource("project-bible", "blueprint://project-bible", async () => ({
  contents: [
    {
      uri: "blueprint://project-bible",
      mimeType: "text/markdown",
      text: data.projectBible,
    },
  ],
}));

// Tools
server.tool("get_architecture_summary", {}, async () => ({
  content: [{ type: "text", text: data.architectureSummary }],
}));

server.tool(
  "get_api_endpoint",
  {
    endpoint: z
      .string()
      .describe("API endpoint path, e.g. 'users' or 'auth/login'"),
  },
  async ({ endpoint }) => ({
    content: [{ type: "text", text: data.getApiEndpoint(endpoint) }],
  })
);

server.tool(
  "get_db_schema",
  { table: z.string().describe("Database table name, e.g. 'users'") },
  async ({ table }) => ({
    content: [{ type: "text", text: data.getDbSchema(table) }],
  })
);

server.tool("list_all_resources", {}, async () => ({
  content: [
    { type: "text", text: JSON.stringify(data.listResources(), null, 2) },
  ],
}));

// Start server -- CRITICAL: use console.error, NOT console.log (stdout = JSON-RPC)
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Blueprint MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
