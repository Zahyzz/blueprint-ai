import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const projectId = params.id;

  const { data: project, error: projectError } = await supabaseAdmin
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (projectError || !project) {
    return new Response(JSON.stringify({ error: "Project not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { data: agentOutputs, error: agentsError } = await supabaseAdmin
    .from("agent_outputs")
    .select("*")
    .eq("project_id", projectId);

  if (agentsError) {
    return new Response(
      JSON.stringify({ error: "Failed to fetch agent outputs" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const agents: Record<string, unknown> = {};
  for (const output of agentOutputs || []) {
    agents[output.agent_name] = {
      status: output.status,
      duration_ms: output.duration_ms,
      tokens_used: output.tokens_used,
      output: output.output_json,
    };
  }

  return new Response(
    JSON.stringify({
      id: project.id,
      description: project.description,
      status: project.status,
      github_repo_url: project.github_repo_url,
      created_at: project.created_at,
      agents,
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}
