"use client";

interface ProjectData {
  id: string;
  description: string;
  status: string;
  github_repo_url: string | null;
  agents: Record<string, {
    status: string;
    duration_ms: number;
    output: Record<string, unknown>;
  }>;
}

interface ProjectBibleProps {
  project: ProjectData;
}

export function ProjectBible({ project }: ProjectBibleProps) {
  const architect = project.agents.architect?.output;

  return (
    <div className="bg-secondary/20 border border-border rounded-xl p-6 space-y-4">
      <h2 className="text-2xl font-bold text-foreground">
        {String(architect?.system_name || "Project")} Bible
      </h2>

      <p className="text-muted-foreground">{project.description}</p>

      {architect != null ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          {/* Architecture Style */}
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Architecture
            </h3>
            <p className="text-foreground">
              {String(architect.architecture_style || "")}
            </p>
            <p className="text-sm text-muted-foreground">
              {String(architect.architecture_rationale || "")}
            </p>
          </div>

          {/* Tech Stack */}
          {architect.tech_stack != null &&
            typeof architect.tech_stack === "object" ? (
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(
                    architect.tech_stack as Record<
                      string,
                      { framework?: string; engine?: string; strategy?: string; platform?: string; tool?: string }
                    >
                  ).map(([key, val]) => (
                    <span
                      key={key}
                      className="px-2 py-1 bg-secondary rounded text-xs text-foreground"
                    >
                      {val?.framework ||
                        val?.engine ||
                        val?.strategy ||
                        val?.platform ||
                        val?.tool ||
                        key}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

          {/* Key Decisions */}
          {Array.isArray(architect.key_decisions) ? (
            <div className="col-span-full space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Key Decisions
              </h3>
              <ul className="space-y-2">
                {(
                  architect.key_decisions as {
                    decision: string;
                    rationale: string;
                  }[]
                ).map((decision, i) => (
                  <li
                    key={i}
                    className="text-sm text-foreground/90 border-l-2 border-border pl-3"
                  >
                    <span className="font-medium">{decision.decision}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      -- {decision.rationale}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Stats */}
          <div className="col-span-full flex gap-6 pt-2 border-t border-border">
            {Object.entries(project.agents).map(([name, agent]) => (
              <div key={name} className="text-center">
                <div className="text-xs text-muted-foreground capitalize">
                  {name}
                </div>
                <div
                  className={`text-sm font-medium ${
                    agent.status === "completed"
                      ? "text-green-400"
                      : agent.status === "failed"
                      ? "text-red-400"
                      : "text-muted-foreground"
                  }`}
                >
                  {agent.status === "completed"
                    ? `${(agent.duration_ms / 1000).toFixed(1)}s`
                    : agent.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
