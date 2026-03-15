export interface AgentConfig {
  name: AgentName;
  model: string;
  staggerMs: number;
}

export type AgentName = "architect" | "data" | "api" | "frontend" | "pm";

export type AgentStatus = "pending" | "running" | "completed" | "failed";

export interface AgentResult {
  agent: AgentName;
  status: AgentStatus;
  output?: Record<string, unknown>;
  error?: string;
  files: GeneratedFile[];
  issues: GitHubIssue[];
  metadata: AgentMetadata;
  durationMs: number;
  tokensUsed: number;
}

export interface AgentMetadata {
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
}

export interface GeneratedFile {
  path: string;
  content: string;
  description?: string;
}

export interface GitHubIssue {
  title: string;
  body: string;
  labels: string[];
  sprint?: string;
  storyPoints?: number;
  priority?: "high" | "medium" | "low";
}

export type ProgressEvent =
  | { type: "agent_start"; agent: string; model: string }
  | { type: "agent_progress"; agent: string; status: string }
  | { type: "agent_complete"; agent: string; durationMs: number; tokens: number }
  | { type: "agent_retry"; agent: string; attempt: number; error: string }
  | { type: "agent_failed"; agent: string; error: string }
  | { type: "all_complete"; totalDurationMs: number; totalTokens: number }
  | { type: "error"; agent: string; error: string };
