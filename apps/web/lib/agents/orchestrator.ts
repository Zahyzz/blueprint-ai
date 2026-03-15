import { callAgent } from "./agent-runner";
import type { AgentResult, AgentConfig, AgentName, ProgressEvent } from "./types";

const AGENT_CONFIGS: AgentConfig[] = [
  { name: "architect", model: "claude-opus-4-20250514", staggerMs: 0 },
  { name: "data", model: "claude-sonnet-4-20250514", staggerMs: 100 },
  { name: "api", model: "claude-sonnet-4-20250514", staggerMs: 200 },
  { name: "frontend", model: "claude-sonnet-4-20250514", staggerMs: 300 },
  { name: "pm", model: "claude-haiku-4-20250307", staggerMs: 500 },
];

const MAX_RETRIES = 2;
const RETRY_BACKOFF_MS = 5000;

export interface OrchestrationResult {
  results: AgentResult[];
  totalDurationMs: number;
  totalTokens: number;
}

export async function orchestrateAgents(
  description: string,
  onProgress: (event: ProgressEvent) => void
): Promise<OrchestrationResult> {
  const startTime = Date.now();

  const agentPromises = AGENT_CONFIGS.map(async (config) => {
    // Stagger the start
    if (config.staggerMs > 0) {
      await delay(config.staggerMs);
    }

    onProgress({ type: "agent_start", agent: config.name, model: config.model });

    // Retry logic: retry individual agent on failure, do NOT restart all 5
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const result = await callAgent(
          config.name,
          config.model,
          description,
          (status: string) => {
            onProgress({ type: "agent_progress", agent: config.name, status });
          }
        );

        onProgress({
          type: "agent_complete",
          agent: config.name,
          durationMs: result.durationMs,
          tokens: result.tokensUsed,
        });

        return result;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";

        if (attempt < MAX_RETRIES) {
          onProgress({
            type: "agent_retry",
            agent: config.name,
            attempt: attempt + 1,
            error: errorMessage,
          });
          await delay(RETRY_BACKOFF_MS * (attempt + 1));
        } else {
          onProgress({
            type: "agent_failed",
            agent: config.name,
            error: errorMessage,
          });
          // Return a failure result rather than crashing all agents
          return {
            agent: config.name as AgentName,
            status: "failed" as const,
            error: errorMessage,
            output: undefined,
            files: [],
            issues: [],
            metadata: {},
            durationMs: Date.now() - startTime,
            tokensUsed: 0,
          };
        }
      }
    }

    // TypeScript: unreachable, but satisfy the compiler
    return {
      agent: config.name as AgentName,
      status: "failed" as const,
      error: "Exhausted retries",
      output: undefined,
      files: [],
      issues: [],
      metadata: {},
      durationMs: Date.now() - startTime,
      tokensUsed: 0,
    };
  });

  // Promise.all waits for ALL agents to finish (success or handled failure)
  const results = await Promise.all(agentPromises);

  const totalDurationMs = Date.now() - startTime;
  const totalTokens = results.reduce((sum, r) => sum + (r?.tokensUsed || 0), 0);

  onProgress({ type: "all_complete", totalDurationMs, totalTokens });

  return { results: results as AgentResult[], totalDurationMs, totalTokens };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
