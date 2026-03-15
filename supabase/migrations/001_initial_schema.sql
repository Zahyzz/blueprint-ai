-- Supabase/PostgreSQL schema for Blueprint
-- Migration: 001_initial_schema.sql

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- PROJECTS TABLE
-- Stores each generation request and its status
-- ============================================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,                    -- GitHub user ID or Supabase auth ID
  description TEXT NOT NULL,                -- User's plain-English project description
  status TEXT NOT NULL DEFAULT 'pending',   -- pending | running | completed | failed
  github_repo_url TEXT,                     -- URL of created GitHub repo (null until created)
  github_repo_owner TEXT,                   -- GitHub repo owner
  github_repo_name TEXT,                    -- GitHub repo name
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);

-- ============================================================
-- AGENT_OUTPUTS TABLE
-- Stores the output from each of the 5 agents per project
-- ============================================================
CREATE TABLE agent_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  agent_name TEXT NOT NULL,                 -- architect | data | api | frontend | pm
  model_used TEXT NOT NULL,                 -- claude-opus-4-20250514, claude-sonnet-4-20250514, etc.
  output_json JSONB NOT NULL,              -- Full structured output from the agent
  tokens_used INTEGER,                      -- Total tokens consumed
  input_tokens INTEGER,                     -- Input tokens
  output_tokens INTEGER,                    -- Output tokens
  duration_ms INTEGER,                      -- How long the agent took
  status TEXT NOT NULL DEFAULT 'pending',   -- pending | running | completed | failed
  error_message TEXT,                       -- Error details if failed
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agent_outputs_project ON agent_outputs(project_id);
CREATE INDEX idx_agent_outputs_agent ON agent_outputs(agent_name);

-- ============================================================
-- MCP_RESOURCES TABLE
-- Stores MCP-servable resources generated for each project
-- ============================================================
CREATE TABLE mcp_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  resource_uri TEXT NOT NULL,              -- e.g., blueprint://architecture
  resource_name TEXT NOT NULL,             -- Human-readable name
  content_json JSONB NOT NULL,            -- The resource content
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mcp_resources_project ON mcp_resources(project_id);
CREATE UNIQUE INDEX idx_mcp_resources_uri ON mcp_resources(project_id, resource_uri);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcp_resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT USING (user_id = auth.uid()::TEXT);
CREATE POLICY "Users can insert own projects"
  ON projects FOR INSERT WITH CHECK (user_id = auth.uid()::TEXT);

CREATE POLICY "Users can view own agent outputs"
  ON agent_outputs FOR SELECT
  USING (project_id IN (SELECT id FROM projects WHERE user_id = auth.uid()::TEXT));

CREATE POLICY "Users can view own MCP resources"
  ON mcp_resources FOR SELECT
  USING (project_id IN (SELECT id FROM projects WHERE user_id = auth.uid()::TEXT));
