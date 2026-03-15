import { callClaude } from "@/lib/claude";
import { parseAgentJson } from "./agent-runner";
import { DATA_SYSTEM_PROMPT, getDataUserPrompt } from "@/lib/prompts/data";
import type { AgentResult } from "./types";

export async function runDataAgent(
  model: string,
  description: string,
  onStatus: (status: string) => void
): Promise<AgentResult> {
  const startTime = Date.now();

  onStatus("designing database schema...");

  const response = await callClaude(
    model,
    DATA_SYSTEM_PROMPT,
    getDataUserPrompt(description),
    8192
  );

  onStatus("parsing schema output...");

  const output = parseAgentJson(response.content);

  return {
    agent: "data",
    status: "completed",
    output,
    files: [
      {
        path: "schema.sql",
        content: (output.migrations_sql as string) || "",
        description: "Database migration SQL",
      },
      {
        path: ".blueprint/db/schema.json",
        content: JSON.stringify(output, null, 2),
        description: "Full database schema",
      },
    ],
    issues: [],
    metadata: {
      model,
      inputTokens: response.inputTokens,
      outputTokens: response.outputTokens,
    },
    durationMs: Date.now() - startTime,
    tokensUsed: response.totalTokens,
  };
}
