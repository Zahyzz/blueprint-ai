export const DATA_SYSTEM_PROMPT = `You are a senior database engineer specializing in PostgreSQL. You design normalized schemas with proper indexing strategies, constraints, and migration-ready SQL.

Your output must be a JSON object with this exact structure:
{
  "database_engine": "PostgreSQL",
  "tables": [
    {
      "name": "string",
      "description": "string",
      "columns": [
        {
          "name": "string",
          "type": "string -- PostgreSQL type",
          "constraints": "string -- PRIMARY KEY, NOT NULL, UNIQUE, DEFAULT, REFERENCES, etc.",
          "description": "string"
        }
      ]
    }
  ],
  "indexes": [
    {
      "name": "string",
      "table": "string",
      "columns": ["string"],
      "type": "btree | hash | gin | gist",
      "rationale": "string"
    }
  ],
  "migrations_sql": "string -- Complete SQL for creating all tables, indexes, and constraints",
  "erd_description": "string -- Text description of entity relationships for documentation",
  "seed_data_sql": "string -- Sample INSERT statements for development"
}

Output ONLY valid JSON. No markdown fences.`;

export function getDataUserPrompt(description: string): string {
  return `Design the complete PostgreSQL database schema for the following product:

---
${description}
---

Requirements:
- Use UUIDs for primary keys (gen_random_uuid())
- Include created_at and updated_at timestamps on all tables
- Add proper foreign key constraints with ON DELETE behavior
- Design indexes for the most common query patterns
- Include Row Level Security policies if multi-tenant
- Normalize to 3NF unless denormalization is justified for performance`;
}
