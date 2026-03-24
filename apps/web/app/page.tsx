"use client";

import { useState } from "react";
import { ProjectForm } from "@/components/project-form";
import { GitHubConnect } from "@/components/github-connect";
import { useGitHubAuth } from "@/hooks/use-github-auth";

const EXAMPLE_IDEAS = [
  "A project management tool with kanban boards, team collaboration, and time tracking",
  "A recipe sharing platform with user profiles, meal planning, and grocery list generation",
  "A fitness tracking app with workout logging, progress charts, and social challenges",
];

export default function HomePage() {
  const { token, isConnected } = useGitHubAuth();
  const [demoMode, setDemoMode] = useState(false);

  const showForm = isConnected || demoMode;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16">
      <div className="max-w-3xl w-full space-y-12 text-center">
        {/* Hero */}
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
            Blueprint
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From idea to architected codebase in 60 seconds
          </p>
          <p className="text-sm text-muted-foreground/70">
            5 AI agents run in parallel to generate database schemas, OpenAPI specs,
            component trees, and GitHub Issues
          </p>
        </div>

        {/* GitHub Connect or Generate Form */}
        <div className="space-y-6">
          {!showForm ? (
            <div className="space-y-4">
              <GitHubConnect />
              <div className="flex items-center gap-3 justify-center">
                <div className="h-px w-16 bg-border" />
                <span className="text-xs text-muted-foreground/50">or</span>
                <div className="h-px w-16 bg-border" />
              </div>
              <button
                onClick={() => setDemoMode(true)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
              >
                Continue without GitHub (demo mode)
              </button>
            </div>
          ) : (
            <ProjectForm githubToken={token || "demo"} />
          )}
        </div>

        {/* Example Ideas */}
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Try an example:</p>
          <div className="flex flex-col gap-2">
            {EXAMPLE_IDEAS.map((idea, i) => (
              <button
                key={i}
                onClick={() => {
                  setDemoMode(true);
                  const textarea = document.querySelector("textarea");
                  if (textarea) {
                    textarea.value = idea;
                    textarea.dispatchEvent(new Event("input", { bubbles: true }));
                    textarea.focus();
                  }
                }}
                className="text-left px-4 py-3 rounded-lg border border-border/50 text-sm text-muted-foreground hover:border-border hover:text-foreground transition-colors"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-muted-foreground/50">
          Powered by Claude Opus, Sonnet, and Haiku
        </p>
      </div>
    </div>
  );
}
