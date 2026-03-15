import { callClaude } from "@/lib/claude";
import { parseAgentJson } from "./agent-runner";
import { ARCHITECT_SYSTEM_PROMPT, getArchitectUserPrompt } from "@/lib/prompts/architect";
import type { AgentResult } from "./types";

export async function runArchitectAgent(
  model: string,
  description: string,
  onStatus: (status: string) => void
): Promise<AgentResult> {
  const startTime = Date.now();

  onStatus("generating system design...");

  const response = await callClaude(
    model,
    ARCHITECT_SYSTEM_PROMPT,
    getArchitectUserPrompt(description),
    8192
  );

  onStatus("parsing architecture output...");

  const output = parseAgentJson(response.content);

  return {
    agent: "architect",
    status: "completed",
    output,
    files: [
      {
        path: ".blueprint/architecture.md",
        content: JSON.stringify(output, null, 2),
        description: "System architecture document",
      },
      {
        path: ".blueprint/decisions.md",
        content: JSON.stringify(output.key_decisions || [], null, 2),
        description: "Architecture decisions",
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
