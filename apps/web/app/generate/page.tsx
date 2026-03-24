"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback, Suspense } from "react";
import { AgentProgress } from "@/components/agent-progress";
import type { AgentState } from "@/hooks/use-sse";

const INITIAL_AGENTS: AgentState[] = [
  { name: "architect", model: "claude-opus-4-20250514", status: "pending" },
  { name: "data", model: "claude-sonnet-4-20250514", status: "pending" },
  { name: "api", model: "claude-sonnet-4-20250514", status: "pending" },
  { name: "frontend", model: "claude-sonnet-4-20250514", status: "pending" },
  { name: "pm", model: "claude-haiku-4-20250307", status: "pending" },
];

function GenerateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const description = searchParams.get("desc");
  const githubToken = searchParams.get("token") || "demo";

  const [agents, setAgents] = useState<AgentState[]>(INITIAL_AGENTS);
  const [isComplete, setIsComplete] = useState(false);
  const [totalDuration, setTotalDuration] = useState<number | null>(null);
  const [totalTokens, setTotalTokens] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const startedRef = useRef(false);

  const updateAgent = useCallback(
    (agentName: string, updates: Partial<AgentState>) => {
      setAgents((prev) =>
        prev.map((a) => (a.name === agentName ? { ...a, ...updates } : a))
      );
    },
    []
  );

  useEffect(() => {
    if (!description || startedRef.current) return;
    startedRef.current = true;

    async function runGeneration() {
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description, githubToken }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({ error: "Request failed" }));
          setError(data.error || `HTTP ${res.status}`);
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          setError("No response body");
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Parse SSE events from buffer
          const lines = buffer.split("\n");
          buffer = lines.pop() || ""; // Keep incomplete line in buffer

          let eventType = "";
          for (const line of lines) {
            if (line.startsWith("event: ")) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith("data: ") && eventType) {
              try {
                const data = JSON.parse(line.slice(6));

                // Capture projectId from first event
                if (data.projectId && !projectId) {
                  setProjectId(data.projectId);
                }

                switch (eventType) {
                  case "agent_start":
                    updateAgent(data.agent, {
                      status: "running",
                      model: data.model,
                    });
                    break;
                  case "agent_progress":
                    updateAgent(data.agent, {
                      statusMessage: data.status,
                    });
                    break;
                  case "agent_complete":
                    updateAgent(data.agent, {
                      status: "completed",
                      durationMs: data.durationMs,
                      tokens: data.tokens,
                    });
                    break;
                  case "agent_retry":
                    updateAgent(data.agent, {
                      statusMessage: `Retrying (attempt ${data.attempt})...`,
                      retryCount: data.attempt,
                    });
                    break;
                  case "agent_failed":
                    updateAgent(data.agent, {
                      status: "failed",
                      error: data.error,
                    });
                    break;
                  case "all_complete":
                    setIsComplete(true);
                    setTotalDuration(data.totalDurationMs);
                    setTotalTokens(data.totalTokens);
                    break;
                  case "error":
                    setError(data.error);
                    break;
                }
              } catch {
                // Skip malformed JSON
              }
              eventType = "";
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Connection failed");
      }
    }

    runGeneration();
  }, [description, githubToken, updateAgent, projectId]);

  useEffect(() => {
    if (isComplete && projectId) {
      const timer = setTimeout(() => {
        router.push(`/projects/${projectId}`);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isComplete, projectId, router]);

  if (!description) {
    router.replace("/");
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Generating Architecture
          </h1>
          <p className="text-muted-foreground">
            5 AI agents are analyzing your project description
          </p>
          <p className="text-sm text-muted-foreground/50 max-w-xl mx-auto mt-2 italic">
            &ldquo;{description.slice(0, 120)}{description.length > 120 ? "..." : ""}&rdquo;
          </p>
        </div>

        <AgentProgress agents={agents} />

        {error && (
          <div className="text-center space-y-2">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={() => router.push("/")}
              className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
            >
              Go back and try again
            </button>
          </div>
        )}

        {isComplete && (
          <div className="text-center space-y-2">
            <p className="text-lg text-green-400 font-medium">
              All agents complete!
            </p>
            <p className="text-sm text-muted-foreground">
              Generated in {((totalDuration || 0) / 1000).toFixed(1)}s using{" "}
              {totalTokens?.toLocaleString()} tokens
            </p>
            <p className="text-sm text-muted-foreground animate-pulse">
              Redirecting to results...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <GenerateContent />
    </Suspense>
  );
}
