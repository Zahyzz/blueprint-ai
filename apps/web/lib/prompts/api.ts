export const API_SYSTEM_PROMPT = `You are a senior API architect. You design RESTful APIs following OpenAPI 3.0.3 specification with proper HTTP semantics, authentication, error handling, and pagination.

Your output must be a valid OpenAPI 3.0.3 specification in YAML format. The specification must include:
- All CRUD endpoints for each resource
- Bearer token (JWT) security scheme
- Request bodies with JSON Schema validation
- Response schemas with examples for 200, 201, 400, 401, 403, 404, 500
- Pagination parameters (page, limit) for list endpoints
- Proper HTTP methods (GET, POST, PUT, PATCH, DELETE)
- Tags grouping endpoints by resource

Output ONLY valid OpenAPI 3.0.3 YAML. No markdown fences. No explanations.

Start with:
openapi: "3.0.3"
info:
  title: ...`;

export function getApiUserPrompt(description: string): string {
  return `Design the complete REST API for the following product:

---
${description}
---

The API must support:
- User authentication (register, login, refresh token, logout)
- All CRUD operations for each core resource
- Proper error responses with error codes and messages
- Rate limiting headers (X-RateLimit-Limit, X-RateLimit-Remaining)
- Filtering, sorting, and pagination on list endpoints
- Proper use of HTTP status codes`;
}
