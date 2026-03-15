"use client";

import { useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { ProjectBible } from "@/components/project-bible";
import { useGitHubAuth } from "@/hooks/use-github-auth";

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

type TabName = "architecture" | "database" | "api" | "frontend" | "issues";

const TABS: { key: TabName; label: string; agent: string }[] = [
  { key: "architecture", label: "Architecture", agent: "architect" },
  { key: "database", label: "Database", agent: "data" },
  { key: "api", label: "API", agent: "api" },
  { key: "frontend", label: "Frontend", agent: "frontend" },
  { key: "issues", label: "Issues", agent: "pm" },
];

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { token } = useGitHubAuth();

  const [project, setProject] = useState<ProjectData | null>(null);
  const [activeTab, setActiveTab] = useState<TabName>("architecture");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<"repo" | "issues" | null>(null);

  useEffect(() => {
    async function fetchProject() {
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        if (res.ok) {
          const data = await res.json();
          setProject(data);
        }
      } catch (err) {
        console.error("Failed to fetch project:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProject();
  }, [projectId]);

  const handleCreateRepo = useCallback(async () => {
    if (!token || !project) return;
    setCreating("repo");
    try {
      const res = await fetch("/api/github/create-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          repoName: (project.agents.architect?.output?.system_name as string || "my-project")
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, "-"),
          isPrivate: false,
          githubToken: token,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProject((prev) =>
          prev ? { ...prev, github_repo_url: data.repoUrl } : prev
        );
      }
    } catch (err) {
      console.error("Failed to create repo:", err);
    } finally {
      setCreating(null);
    }
  }, [token, project]);

  const handleCreateIssues = useCallback(async () => {
    if (!token || !project) return;
    setCreating("issues");
    try {
      await fetch("/api/github/create-issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          githubToken: token,
        }),
      });
    } catch (err) {
      console.error("Failed to create issues:", err);
    } finally {
      setCreating(null);
    }
  }, [token, project]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  const activeAgent = TABS.find((t) => t.key === activeTab);
  const agentOutput = activeAgent
    ? project.agents[activeAgent.agent]?.output
    : null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Project Bible */}
      <ProjectBible project={project} />

      {/* Actions */}
      <div className="flex gap-4 flex-wrap">
        {!project.github_repo_url ? (
          <button
            onClick={handleCreateRepo}
            disabled={creating === "repo" || !token}
            className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            {creating === "repo" ? "Creating..." : "Create GitHub Repo"}
          </button>
        ) : (
          <a
            href={project.github_repo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors"
          >
            View on GitHub
          </a>
        )}

        {project.github_repo_url && (
          <button
            onClick={handleCreateIssues}
            disabled={creating === "issues" || !token}
            className="px-4 py-2 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 disabled:opacity-50 transition-colors"
          >
            {creating === "issues" ? "Creating..." : "Create Issues"}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-secondary/30 rounded-lg p-6">
        {agentOutput ? (
          <pre className="text-sm text-foreground/90 whitespace-pre-wrap overflow-auto max-h-[600px]">
            {typeof agentOutput === "string"
              ? agentOutput
              : JSON.stringify(agentOutput, null, 2)}
          </pre>
        ) : (
          <p className="text-muted-foreground">No output available for this agent.</p>
        )}
      </div>

      {/* MCP Setup */}
      <div className="bg-secondary/20 border border-border rounded-lg p-6 space-y-3">
        <h3 className="text-lg font-semibold text-foreground">
          MCP Server Setup
        </h3>
        <p className="text-sm text-muted-foreground">
          Add this to your project's <code className="text-foreground">.mcp.json</code> to
          query architecture decisions from Claude Code:
        </p>
        <pre className="bg-background rounded-lg p-4 text-sm text-foreground/90 overflow-auto">
{JSON.stringify(
  {
    mcpServers: {
      blueprint: {
        type: "stdio",
        command: "npx",
        args: ["-y", "blueprint-mcp"],
        env: {
          BLUEPRINT_PROJECT_DIR: "./.blueprint",
        },
      },
    },
  },
  null,
  2
)}
        </pre>
      </div>
    </div>
  );
}
