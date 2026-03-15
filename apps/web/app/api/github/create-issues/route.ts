import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { createGitHubIssues } from "@/lib/github";

const BLUEPRINT_LABELS = [
  { name: "enhancement", color: "a2eeef", description: "New feature or request" },
  { name: "bug", color: "d73a4a", description: "Something isn't working" },
  { name: "backend", color: "0075ca", description: "Backend work" },
  { name: "frontend", color: "7057ff", description: "Frontend work" },
  { name: "database", color: "008672", description: "Database work" },
  { name: "priority:high", color: "b60205", description: "High priority" },
  { name: "priority:medium", color: "fbca04", description: "Medium priority" },
  { name: "priority:low", color: "0e8a16", description: "Low priority" },
];

export async function POST(req: NextRequest) {
  try {
    const { projectId, githubToken } = await req.json();

    if (!projectId || !githubToken) {
      return new Response(
        JSON.stringify({ error: "projectId and githubToken are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get project details
    const { data: project } = await supabaseAdmin
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (!project?.github_repo_owner || !project?.github_repo_name) {
      return new Response(
        JSON.stringify({ error: "Project repo not found. Create the repo first." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get PM agent output
    const { data: pmOutput } = await supabaseAdmin
      .from("agent_outputs")
      .select("*")
      .eq("project_id", projectId)
      .eq("agent_name", "pm")
      .single();

    if (!pmOutput?.output_json) {
      return new Response(
        JSON.stringify({ error: "PM agent output not found" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const issues = pmOutput.output_json.issues || [];
    const sprints = pmOutput.output_json.sprints || [];

    const result = await createGitHubIssues(
      githubToken,
      project.github_repo_owner,
      project.github_repo_name,
      BLUEPRINT_LABELS,
      issues,
      sprints
    );

    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
