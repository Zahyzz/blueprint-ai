import type { ProjectData } from "./data-loader.js";

export interface ToolResponse {
  content: Array<{
    type: "text";
    text: string;
  }>;
}

/**
 * Get a concise summary of the system architecture.
 */
export function getArchitectureSummary(data: ProjectData): ToolResponse {
  return {
    content: [{ type: "text", text: data.architectureSummary }],
  };
}

/**
 * Get the OpenAPI spec for a specific endpoint.
 */
export function getApiEndpoint(
  data: ProjectData,
  endpoint: string
): ToolResponse {
  return {
    content: [{ type: "text", text: data.getApiEndpoint(endpoint) }],
  };
}

/**
 * Get the SQL schema for a specific table.
 */
export function getDbSchema(data: ProjectData, table: string): ToolResponse {
  return {
    content: [{ type: "text", text: data.getDbSchema(table) }],
  };
}

/**
 * List all available Blueprint resources for this project.
 */
export function listAllResources(data: ProjectData): ToolResponse {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data.listResources(), null, 2),
      },
    ],
  };
}
