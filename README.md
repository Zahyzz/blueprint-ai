# Blueprint

> From idea to architected codebase in 60 seconds

[![npm version](https://img.shields.io/npm/v/blueprint-mcp)](https://www.npmjs.com/package/blueprint-mcp)
[![GitHub stars](https://img.shields.io/github/stars/zahyaziz/blueprint-ai)](https://github.com/zahyaziz/blueprint-ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-green)](https://modelcontextprotocol.io)
[![Claude API](https://img.shields.io/badge/Claude-API-orange)](https://anthropic.com)

Blueprint takes a plain-English product description and runs five specialized AI agents in parallel -- Architect, Data Engineer, API Designer, Frontend Planner, and Project Manager -- to produce a fully scaffolded GitHub repository with database schemas, OpenAPI specs, component trees, and categorized GitHub Issues. Every generated project includes an MCP server so you can query architecture decisions directly from Claude Code.

## Demo

<!-- GIF shows: user types "A project management tool with kanban boards" -> 5 agent cards appear showing live progress -> GitHub repo link appears with 24 files committed and 18 issues created -> developer opens Claude Code and asks "why was PostgreSQL chosen?" and gets an answer from the MCP server -->

![Blueprint Demo](https://blueprint.zahyaziz.dev/demo.gif)

## Features

- **5 Parallel AI Agents** -- Architect (Opus), Data, API, Frontend (Sonnet), PM (Haiku) run simultaneously
- **Full GitHub Repo** -- Scaffold files committed in a single commit with proper directory structure
- **GitHub Issues** -- Sprint-organized issues with labels, story points, and acceptance criteria
- **OpenAPI Spec** -- Validated OpenAPI 3.0.3 specification for every endpoint
- **Database Schema** -- PostgreSQL migrations with indexes, constraints, and seed data
- **MCP Server** -- Query architecture decisions from Claude Code while building
- **Project Bible** -- Single-document summary of all architectural decisions
- **Live Progress** -- Watch all 5 agents work in real-time with streaming updates

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+
- A [Claude API key](https://console.anthropic.com/)
- A [Supabase project](https://supabase.com/)
- A [GitHub OAuth App](https://github.com/settings/developers)

### Installation

```bash
# Clone the repository
git clone https://github.com/zahyaziz/blueprint-ai.git
cd blueprint-ai

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Fill in your API keys in .env

# Run the database migration
# (Apply supabase/migrations/001_initial_schema.sql to your Supabase project)

# Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to start generating project architectures.

### Use the Web App

1. Visit [blueprint.zahyaziz.dev](https://blueprint.zahyaziz.dev)
2. Connect your GitHub account
3. Describe your project in plain English
4. Watch 5 agents architect your project in parallel
5. Get a GitHub repo with scaffold, issues, and MCP server

### Use the MCP Server

After Blueprint generates your project, add the MCP server to your `.mcp.json`:

```json
{
  "mcpServers": {
    "blueprint": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "blueprint-mcp"],
      "env": {
        "BLUEPRINT_PROJECT_DIR": "/path/to/your/project/.blueprint"
      }
    }
  }
}
```

Then query architecture decisions directly from Claude Code:

- "Why was PostgreSQL chosen for this project?"
- "Show me the API spec for the users endpoint"
- "What are the key architecture decisions?"

## Architecture

```mermaid
flowchart LR
    A[Product Description] --> B[Blueprint Engine]
    B --> C[Architect Agent\nClaude Opus]
    B --> D[Data Agent\nClaude Sonnet]
    B --> E[API Agent\nClaude Sonnet]
    B --> F[Frontend Agent\nClaude Sonnet]
    B --> G[PM Agent\nClaude Haiku]
    C & D & E & F & G --> H[Result Aggregation]
    H --> I[GitHub Repo\nScaffold + Issues]
    H --> J[MCP Server\nnpm Package]
    J --> K[Claude Code\nQuery Decisions]
```

## Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion, shadcn/ui
- **AI**: Claude API (Opus + Sonnet + Haiku)
- **GitHub**: Octokit, OAuth App
- **MCP**: @modelcontextprotocol/sdk, stdio transport
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel + npm registry

## Contributing

Contributions are welcome. Please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT -- see [LICENSE](LICENSE) for details.
