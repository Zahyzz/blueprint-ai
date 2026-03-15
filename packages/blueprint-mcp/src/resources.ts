import type { ProjectData } from "./data-loader.js";

export interface ResourceResponse {
  contents: Array<{
    uri: string;
    mimeType: string;
    text: string;
  }>;
}

/**
 * Get the architecture resource.
 */
export function getArchitectureResource(data: ProjectData): ResourceResponse {
  return {
    contents: [
      {
        uri: "blueprint://architecture",
        mimeType: "text/markdown",
        text: data.architecture,
      },
    ],
  };
}

/**
 * Get the decisions resource.
 */
export function getDecisionsResource(data: ProjectData): ResourceResponse {
  return {
    contents: [
      {
        uri: "blueprint://decisions",
        mimeType: "text/markdown",
        text: data.decisions,
      },
    ],
  };
}

/**
 * Get the project bible resource.
 */
export function getProjectBibleResource(data: ProjectData): ResourceResponse {
  return {
    contents: [
      {
        uri: "blueprint://project-bible",
        mimeType: "text/markdown",
        text: data.projectBible,
      },
    ],
  };
}

/**
 * Get an API endpoint resource.
 */
export function getApiEndpointResource(
  data: ProjectData,
  endpoint: string
): ResourceResponse {
  return {
    contents: [
      {
        uri: `blueprint://api/${endpoint}`,
        mimeType: "text/plain",
        text: data.getApiEndpoint(endpoint),
      },
    ],
  };
}

/**
 * Get a database schema resource.
 */
export function getDbSchemaResource(
  data: ProjectData,
  table: string
): ResourceResponse {
  return {
    contents: [
      {
        uri: `blueprint://db/${table}`,
        mimeType: "application/json",
        text: data.getDbSchema(table),
      },
    ],
  };
}
