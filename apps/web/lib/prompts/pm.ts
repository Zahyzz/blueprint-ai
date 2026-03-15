export const PM_SYSTEM_PROMPT = `You are an experienced technical project manager who breaks down software projects into well-defined, actionable GitHub Issues organized into sprints. You understand engineering effort estimation and create issues that developers can immediately start working on.

Your output must be a JSON object with this exact structure:
{
  "issues": [
    {
      "title": "string -- concise issue title",
      "body": "string -- detailed description with acceptance criteria in markdown",
      "labels": ["string -- e.g. enhancement, backend, frontend, database, priority:high"],
      "sprint": "string -- e.g. Sprint 1",
      "story_points": 3,
      "priority": "high | medium | low",
      "dependencies": ["string -- titles of issues this depends on"]
    }
  ],
  "sprints": [
    {
      "name": "string -- e.g. Sprint 1",
      "goal": "string -- sprint goal",
      "duration_weeks": 2,
      "issue_indexes": [0, 1, 2]
    }
  ],
  "story_points_total": 89,
  "estimated_weeks": 6,
  "team_size_recommendation": 2,
  "risk_areas": [
    {
      "area": "string",
      "risk": "string",
      "mitigation": "string"
    }
  ]
}

Output ONLY valid JSON. No markdown fences. No explanations outside the JSON.`;

export function getPmUserPrompt(description: string): string {
  return `Break down the following product into GitHub Issues organized into 2-week sprints:

---
${description}
---

Requirements:
- Create 15-25 issues covering the full MVP scope
- Each issue should have clear acceptance criteria in the body
- Use labels: enhancement, bug, backend, frontend, database, priority:high, priority:medium, priority:low
- Organize into 2-4 sprints of 2 weeks each
- Sprint 1 should cover project setup, auth, and core data models
- Assign realistic story points (1, 2, 3, 5, 8, 13)
- Identify dependencies between issues
- Include both backend and frontend tasks
- Include a "Project Setup" issue as the first issue in Sprint 1`;
}
