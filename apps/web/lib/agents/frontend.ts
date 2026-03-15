import { callClaude } from "@/lib/claude";
import { parseAgentJson } from "./agent-runner";
import { FRONTEND_SYSTEM_PROMPT, getFrontendUserPrompt } from "@/lib/prompts/frontend";
import type { AgentResult } from "./types";

export async function runFrontendAgent(
  model: string,
  description: string,
  onStatus: (status: string) => void
): Promise<AgentResult> {
  const startTime = Date.now();

  onStatus("planning frontend architecture...");

  const response = await callClaude(
    model,
    FRONTEND_SYSTEM_PROMPT,
    getFrontendUserPrompt(description),
    8192
  );

  onStatus("parsing component tree...");

  const output = parseAgentJson(response.content);

  return {
    agent: "frontend",
    status: "completed",
    output,
    files: [
      {
        path: ".blueprint/frontend/components.json",
        content: JSON.stringify(output, null, 2),
        description: "Frontend component tree and routes",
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
