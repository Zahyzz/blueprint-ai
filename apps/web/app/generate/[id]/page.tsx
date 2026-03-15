"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AgentProgress } from "@/components/agent-progress";
import { useSSE } from "@/hooks/use-sse";

export default function GeneratePage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { agents, isComplete, totalDuration, totalTokens } = useSSE(projectId);

  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => {
        router.push(`/projects/${projectId}`);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isComplete, projectId, router]);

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
        </div>

        <AgentProgress agents={agents} />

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
