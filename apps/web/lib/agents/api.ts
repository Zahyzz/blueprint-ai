import { callClaude } from "@/lib/claude";
import { API_SYSTEM_PROMPT, getApiUserPrompt } from "@/lib/prompts/api";
import type { AgentResult } from "./types";

export async function runApiAgent(
  model: string,
  description: string,
  onStatus: (status: string) => void
): Promise<AgentResult> {
  const startTime = Date.now();

  onStatus("designing API endpoints...");

  const response = await callClaude(
    model,
    API_SYSTEM_PROMPT,
    getApiUserPrompt(description),
    8192
  );

  onStatus("validating OpenAPI spec...");

  // The API agent returns YAML (OpenAPI spec), not JSON
  // We store it as a string in the output
  let output: Record<string, unknown>;
  let validationWarning: string | undefined;

  try {
    // Attempt to validate with @scalar/openapi-parser
    const { validate } = await import("@scalar/openapi-parser");
    const result = await validate(response.content);
    if (!result.valid) {
      validationWarning = `OpenAPI validation warnings: ${
        result.errors?.map((e: { message: string }) => e.message).join(", ") || "unknown"
      }`;
      onStatus("OpenAPI spec has validation warnings");
    }
  } catch {
    // Validation is best-effort
    validationWarning = "OpenAPI validation skipped (parser unavailable)";
  }

  output = {
    openapi_yaml: response.content,
    validation: validationWarning || "valid",
  };

  return {
    agent: "api",
    status: "completed",
    output,
    files: [
      {
        path: "openapi.yaml",
        content: response.content,
        description: "OpenAPI 3.0.3 specification",
      },
    ],
    issues: [],
    metadata: {
      model,
      inputTokens: response.inputTokens,
      outputTokens: response.outputTokens,
    },
    durationMs: Date.now() - startTime,
    tokensUsed: response.totalTokens,
  };
}
