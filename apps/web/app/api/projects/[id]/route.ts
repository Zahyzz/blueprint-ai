import { NextRequest } from "next/server";

function hasSupabase(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const projectId = params.id;

  if (!hasSupabase()) {
    return new Response(
      JSON.stringify({
        id: projectId,
        description: "Demo project (no database configured)",
        status: "completed",
        github_repo_url: null,
        agents: {},
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  }

  const { supabaseAdmin } = await import("@/lib/supabase");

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
