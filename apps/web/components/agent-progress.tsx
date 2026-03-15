"use client";

import { AgentCard } from "./agent-card";
import type { AgentState } from "@/hooks/use-sse";

interface AgentProgressProps {
  agents: AgentState[];
}

export function AgentProgress({ agents }: AgentProgressProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {agents.map((agent) => (
        <AgentCard key={agent.name} agent={agent} />
      ))}
    </div>
  );
}
