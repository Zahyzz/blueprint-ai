import { callClaude } from "@/lib/claude";
import { runArchitectAgent } from "./architect";
import { runDataAgent } from "./data";
import { runApiAgent } from "./api";
import { runFrontendAgent } from "./frontend";
import { runPmAgent } from "./pm";
import type { AgentResult, AgentName } from "./types";

type AgentRunner = (
  model: string,
  description: string,
  onStatus: (status: string) => void
) => Promise<AgentResult>;

const AGENT_RUNNERS: Record<AgentName, AgentRunner> = {
  architect: runArchitectAgent,
  data: runDataAgent,
  api: runApiAgent,
  frontend: runFrontendAgent,
  pm: runPmAgent,
};

export async function callAgent(
  name: AgentName,
  model: string,
  description: string,
  onStatus: (status: string) => void
): Promise<AgentResult> {
  const runner = AGENT_RUNNERS[name];
  if (!runner) {
    throw new Error(`Unknown agent: ${name}`);
  }
  return runner(model, description, onStatus);
}

/**
 * Helper to parse JSON from Claude's response.
 * Handles cases where the response might have markdown fences.
 */
export function parseAgentJson(content: string): Record<string, unknown> {
  let cleaned = content.trim();

  // Strip markdown code fences if present
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }

  return JSON.parse(cleaned);
}

export { callClaude };
