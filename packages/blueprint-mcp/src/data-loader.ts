import * as fs from "fs";
import * as path from "path";

export interface ProjectData {
  architecture: string;
  architectureSummary: string;
  decisions: string;
  projectBible: string;
  getApiEndpoint: (endpoint: string) => string;
  getDbSchema: (table: string) => string;
  listResources: () => ResourceEntry[];
}

export interface ResourceEntry {
  uri: string;
  name: string;
  type: string;
}

function readFileOrDefault(filePath: string, defaultContent: string): string {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return defaultContent;
  }
}

function readJsonOrDefault(
  filePath: string,
  defaultValue: Record<string, unknown>
): Record<string, unknown> {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content);
  } catch {
    return defaultValue;
  }
}

export function loadProjectData(dir: string): ProjectData {
  const resolvedDir = path.resolve(dir);

  const architecture = readFileOrDefault(
    path.join(resolvedDir, "architecture.md"),
    "No architecture document found. Run Blueprint to generate one."
  );

  const decisions = readFileOrDefault(
    path.join(resolvedDir, "decisions.md"),
    "No decisions document found. Run Blueprint to generate one."
  );

  const projectBible = readFileOrDefault(
    path.join(resolvedDir, "project-bible.md"),
    "No project bible found. Run Blueprint to generate one."
  );

  // Parse architecture for summary
  let architectureSummary = architecture;
  try {
    const archJson = readJsonOrDefault(
      path.join(resolvedDir, "architecture.md"),
      {}
    );
    if (archJson.system_name) {
      architectureSummary = [
        `System: ${archJson.system_name}`,
        `Architecture: ${archJson.architecture_style}`,
        `Rationale: ${archJson.architecture_rationale}`,
        "",
        "Services:",
        ...(Array.isArray(archJson.services)
          ? (archJson.services as { name: string; responsibility: string }[]).map(
              (s) => `  - ${s.name}: ${s.responsibility}`
            )
          : []),
      ].join("\n");
    }
  } catch {
    // Use full architecture as summary
  }

  // Load API specs from api/ directory
  const apiDir = path.join(resolvedDir, "api");
  const apiSpecs: Record<string, string> = {};
  try {
    if (fs.existsSync(apiDir)) {
      const files = fs.readdirSync(apiDir);
      for (const file of files) {
        const name = path.basename(file, path.extname(file));
        apiSpecs[name] = fs.readFileSync(path.join(apiDir, file), "utf-8");
      }
    }
  } catch {
    // No API directory
  }

  // Load DB schemas from db/ directory
  const dbDir = path.join(resolvedDir, "db");
  const dbSchemas: Record<string, string> = {};
  try {
    if (fs.existsSync(dbDir)) {
      const files = fs.readdirSync(dbDir);
      for (const file of files) {
        const name = path.basename(file, path.extname(file));
        const content = fs.readFileSync(path.join(dbDir, file), "utf-8");

        // If it's a JSON schema file, try to extract individual table info
        try {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed.tables)) {
            for (const table of parsed.tables) {
              dbSchemas[table.name] = JSON.stringify(table, null, 2);
            }
          } else {
            dbSchemas[name] = content;
          }
        } catch {
          dbSchemas[name] = content;
        }
      }
    }
  } catch {
    // No DB directory
  }

  // Load manifest
  let manifest: Record<string, unknown> = {};
  try {
    const manifestPath = path.join(resolvedDir, "manifest.json");
    if (fs.existsSync(manifestPath)) {
      manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    }
  } catch {
    // No manifest
  }

  return {
    architecture,
    architectureSummary,
    decisions,
    projectBible,

    getApiEndpoint(endpoint: string): string {
      // Try exact match first, then partial
      if (apiSpecs[endpoint]) return apiSpecs[endpoint];

      const normalized = endpoint.replace(/^\//, "").replace(/\//g, "-");
      if (apiSpecs[normalized]) return apiSpecs[normalized];

      // Search in openapi spec
      const openapiPath = path.join(resolvedDir, "api", "openapi.json");
      try {
        if (fs.existsSync(openapiPath)) {
          const spec = JSON.parse(fs.readFileSync(openapiPath, "utf-8"));
          const openapiYaml = spec.openapi_yaml || JSON.stringify(spec, null, 2);
          return `Full OpenAPI spec (search for /${endpoint}):\n\n${openapiYaml}`;
        }
      } catch {
        // Fall through
      }

      return `No API spec found for endpoint: ${endpoint}. Available endpoints: ${Object.keys(apiSpecs).join(", ") || "none"}`;
    },

    getDbSchema(table: string): string {
      if (dbSchemas[table]) return dbSchemas[table];

      return `No schema found for table: ${table}. Available tables: ${Object.keys(dbSchemas).join(", ") || "none"}`;
    },

    listResources(): ResourceEntry[] {
      const resources: ResourceEntry[] = [
        {
          uri: "blueprint://architecture",
          name: "System Architecture",
          type: "document",
        },
        {
          uri: "blueprint://decisions",
          name: "Architecture Decisions",
          type: "document",
        },
        {
          uri: "blueprint://project-bible",
          name: "Project Bible",
          type: "document",
        },
      ];

      for (const endpoint of Object.keys(apiSpecs)) {
        resources.push({
          uri: `blueprint://api/${endpoint}`,
          name: `API: ${endpoint}`,
          type: "api-spec",
        });
      }

      for (const table of Object.keys(dbSchemas)) {
        resources.push({
          uri: `blueprint://db/${table}`,
          name: `DB: ${table}`,
          type: "db-schema",
        });
      }

      return resources;
    },
  };
}
