import { NextRequest } from "next/server";
import { orchestrateAgents } from "@/lib/agents/orchestrator";
import type { ProgressEvent } from "@/lib/agents/types";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const maxDuration = 120;

function hasSupabase(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

async function getSupabaseAdmin() {
  const { supabaseAdmin } = await import("@/lib/supabase");
  return supabaseAdmin;
}

export async function POST(req: NextRequest) {
  try {
    const { description, githubToken } = await req.json();

    if (!description || typeof description !== "string") {
      return new Response(
        JSON.stringify({ error: "description is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    let projectId: string;

    if (hasSupabase()) {
      const supabaseAdmin = await getSupabaseAdmin();
      const { data: project, error: insertError } = await supabaseAdmin
        .from("projects")
        .insert({
          user_id: githubToken ? "github-user" : "anonymous",
          description,
          status: "running",
        })
        .select()
        .single();

      if (insertError || !project) {
        return new Response(
          JSON.stringify({ error: "Failed to create project" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
      projectId = project.id;
    } else {
      projectId = randomUUID();
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: ProgressEvent) => {
          controller.enqueue(
            encoder.encode(
              `event: ${event.type}\ndata: ${JSON.stringify({ ...event, projectId })}\n\n`
            )
          );
        };

        try {
          const result = await orchestrateAgents(description, sendEvent);

          if (hasSupabase()) {
            const supabaseAdmin = await getSupabaseAdmin();

            // Save agent outputs
            for (const agentResult of result.results) {
              await supabaseAdmin.from("agent_outputs").insert({
                project_id: projectId,
                agent_name: agentResult.agent,
                model_used: agentResult.metadata?.model || "unknown",
                output_json: agentResult.output || {},
                tokens_used: agentResult.tokensUsed,
                input_tokens: agentResult.metadata?.inputTokens || 0,
                output_tokens: agentResult.metadata?.outputTokens || 0,
                duration_ms: agentResult.durationMs,
                status: agentResult.status,
                error_message: agentResult.error || null,
              });
            }

            // Generate MCP resources
            const architectOutput = result.results.find(
              (r) => r.agent === "architect"
            );
            if (architectOutput?.output) {
              const resources = [
                {
                  resource_uri: "blueprint://architecture",
                  resource_name: "System Architecture",
                  content_json: architectOutput.output,
                },
                {
                  resource_uri: "blueprint://decisions",
                  resource_name: "Architecture Decisions",
                  content_json:
                    architectOutput.output.key_decisions || [],
                },
                {
                  resource_uri: "blueprint://project-bible",
                  resource_name: "Project Bible",
                  content_json: {
                    description,
                    agents: Object.fromEntries(
                      result.results.map((r) => [r.agent, r.output])
                    ),
                  },
                },
              ];

              for (const resource of resources) {
                await supabaseAdmin.from("mcp_resources").insert({
                  project_id: projectId,
                  ...resource,
                });
              }
            }

            // Update project status
            await supabaseAdmin
              .from("projects")
              .update({ status: "completed" })
              .eq("id", projectId);
          }
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : "Unknown error";
          sendEvent({
            type: "error",
            agent: "orchestrator",
            error: errorMessage,
          });

          if (hasSupabase()) {
            const supabaseAdmin = await getSupabaseAdmin();
            await supabaseAdmin
              .from("projects")
              .update({ status: "failed" })
              .eq("id", projectId);
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
