"use client";

import { motion } from "framer-motion";
import type { AgentState } from "@/hooks/use-sse";

const AGENT_DISPLAY: Record<string, { label: string; icon: string; color: string }> = {
  architect: { label: "Architect", icon: "A", color: "from-violet-500 to-purple-600" },
  data: { label: "Data Engineer", icon: "D", color: "from-emerald-500 to-green-600" },
  api: { label: "API Designer", icon: "P", color: "from-blue-500 to-cyan-600" },
  frontend: { label: "Frontend Planner", icon: "F", color: "from-orange-500 to-amber-600" },
  pm: { label: "Project Manager", icon: "M", color: "from-pink-500 to-rose-600" },
};

interface AgentCardProps {
  agent: AgentState;
}

export function AgentCard({ agent }: AgentCardProps) {
  const display = AGENT_DISPLAY[agent.name] || {
    label: agent.name,
    icon: "?",
    color: "from-gray-500 to-gray-600",
  };

  const isRunning = agent.status === "running";
  const isComplete = agent.status === "completed";
  const isFailed = agent.status === "failed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative p-4 rounded-xl border transition-all duration-300 ${
        isRunning
          ? "border-border bg-secondary/50 shadow-lg"
          : isComplete
          ? "border-green-500/30 bg-green-500/5"
          : isFailed
          ? "border-red-500/30 bg-red-500/5"
          : "border-border/50 bg-secondary/20"
      }`}
    >
      {/* Running indicator */}
      {isRunning && (
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-blue-500/20"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="flex items-start gap-3">
        {/* Agent icon */}
        <div
          className={`w-10 h-10 rounded-lg bg-gradient-to-br ${display.color} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
        >
          {display.icon}
        </div>

        <div className="flex-1 min-w-0">
          {/* Name and model */}
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground text-sm">
              {display.label}
            </h3>
            <span className="text-xs text-muted-foreground/70 truncate">
              {agent.model.split("-").slice(0, 2).join(" ")}
            </span>
          </div>

          {/* Status */}
          <div className="mt-1 flex items-center gap-2">
            {isRunning && (
              <motion.div
                className="w-2 h-2 rounded-full bg-blue-400"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
            {isComplete && (
              <div className="w-2 h-2 rounded-full bg-green-400" />
            )}
            {isFailed && (
              <div className="w-2 h-2 rounded-full bg-red-400" />
            )}
            {agent.status === "pending" && (
              <div className="w-2 h-2 rounded-full bg-gray-500" />
            )}

            <span className="text-xs text-muted-foreground">
              {agent.statusMessage ||
                (isComplete
                  ? "Complete"
                  : isFailed
                  ? agent.error || "Failed"
                  : isRunning
                  ? "Processing..."
                  : "Waiting...")}
            </span>
          </div>

          {/* Metrics */}
          {isComplete && (
            <div className="mt-2 flex gap-3 text-xs text-muted-foreground/70">
              {agent.durationMs && (
                <span>{(agent.durationMs / 1000).toFixed(1)}s</span>
              )}
              {agent.tokens && (
                <span>{agent.tokens.toLocaleString()} tokens</span>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
