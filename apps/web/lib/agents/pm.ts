import { callClaude } from "@/lib/claude";
import { parseAgentJson } from "./agent-runner";
import { PM_SYSTEM_PROMPT, getPmUserPrompt } from "@/lib/prompts/pm";
import type { AgentResult, GitHubIssue } from "./types";

export async function runPmAgent(
  model: string,
  description: string,
  onStatus: (status: string) => void
): Promise<AgentResult> {
  const startTime = Date.now();

  onStatus("generating issues and sprints...");

  const response = await callClaude(
    model,
    PM_SYSTEM_PROMPT,
    getPmUserPrompt(description),
    8192
  );

  onStatus("parsing PM output...");

  const output = parseAgentJson(response.content);

  // Extract issues in our format
  const issues: GitHubIssue[] = Array.isArray(output.issues)
    ? output.issues.map((issue: Record<string, unknown>) => ({
        title: (issue.title as string) || "Untitled issue",
        body: (issue.body as string) || (issue.description as string) || "",
        labels: Array.isArray(issue.labels) ? (issue.labels as string[]) : [],
        sprint: issue.sprint as string | undefined,
        storyPoints: issue.story_points as number | undefined,
        priority: issue.priority as "high" | "medium" | "low" | undefined,
      }))
    : [];

  return {
    agent: "pm",
    status: "completed",
    output,
    files: [],
    issues,
    metadata: {
      model,
      inputTokens: response.inputTokens,
      outputTokens: response.outputTokens,
    },
    durationMs: Date.now() - startTime,
    tokensUsed: response.totalTokens,
  };
}
