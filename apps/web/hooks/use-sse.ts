"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface AgentState {
  name: string;
  model: string;
  status: "pending" | "running" | "completed" | "failed";
  statusMessage?: string;
  durationMs?: number;
  tokens?: number;
  error?: string;
  retryCount?: number;
}

interface UseSSEResult {
  agents: AgentState[];
  isComplete: boolean;
  totalDuration: number | null;
  totalTokens: number | null;
  error: string | null;
}

const INITIAL_AGENTS: AgentState[] = [
  { name: "architect", model: "claude-opus-4-20250514", status: "pending" },
  { name: "data", model: "claude-sonnet-4-20250514", status: "pending" },
  { name: "api", model: "claude-sonnet-4-20250514", status: "pending" },
  { name: "frontend", model: "claude-sonnet-4-20250514", status: "pending" },
  { name: "pm", model: "claude-haiku-4-20250307", status: "pending" },
];

export function useSSE(projectId: string): UseSSEResult {
  const [agents, setAgents] = useState<AgentState[]>(INITIAL_AGENTS);
  const [isComplete, setIsComplete] = useState(false);
  const [totalDuration, setTotalDuration] = useState<number | null>(null);
  const [totalTokens, setTotalTokens] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const updateAgent = useCallback(
    (agentName: string, updates: Partial<AgentState>) => {
      setAgents((prev) =>
        prev.map((a) => (a.name === agentName ? { ...a, ...updates } : a))
      );
    },
    []
  );

  useEffect(() => {
    if (!projectId) return;

    const eventSource = new EventSource(`/api/generate?projectId=${projectId}`);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener("agent_start", (e) => {
      const data = JSON.parse(e.data);
      updateAgent(data.agent, {
        status: "running",
        model: data.model,
      });
    });

    eventSource.addEventListener("agent_progress", (e) => {
      const data = JSON.parse(e.data);
      updateAgent(data.agent, {
        statusMessage: data.status,
      });
    });

    eventSource.addEventListener("agent_complete", (e) => {
      const data = JSON.parse(e.data);
      updateAgent(data.agent, {
        status: "completed",
        durationMs: data.durationMs,
        tokens: data.tokens,
      });
    });

    eventSource.addEventListener("agent_retry", (e) => {
      const data = JSON.parse(e.data);
      updateAgent(data.agent, {
        statusMessage: `Retrying (attempt ${data.attempt})...`,
        retryCount: data.attempt,
      });
    });

    eventSource.addEventListener("agent_failed", (e) => {
      const data = JSON.parse(e.data);
      updateAgent(data.agent, {
        status: "failed",
        error: data.error,
      });
    });

    eventSource.addEventListener("all_complete", (e) => {
      const data = JSON.parse(e.data);
      setIsComplete(true);
      setTotalDuration(data.totalDurationMs);
      setTotalTokens(data.totalTokens);
      eventSource.close();
    });

    eventSource.addEventListener("error", (e) => {
      if (e instanceof MessageEvent) {
        const data = JSON.parse(e.data);
        setError(data.error);
      }
    });

    eventSource.onerror = () => {
      setError("Connection lost");
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [projectId, updateAgent]);

  return { agents, isComplete, totalDuration, totalTokens, error };
}
