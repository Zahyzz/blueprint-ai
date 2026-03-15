"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface ProjectFormProps {
  githubToken: string;
}

export function ProjectForm({ githubToken }: ProjectFormProps) {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!description.trim()) {
        setError("Please describe your project");
        return;
      }

      if (description.trim().length < 20) {
        setError("Please provide a more detailed description (at least 20 characters)");
        return;
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description: description.trim(), githubToken }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to start generation");
        }

        // The response is SSE, but we need the projectId from the first event
        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let projectId: string | null = null;

        while (!projectId) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value);
          const match = text.match(/"projectId":"([^"]+)"/);
          if (match) {
            projectId = match[1];
          }
        }

        reader.cancel();

        if (projectId) {
          router.push(`/generate/${projectId}`);
        } else {
          throw new Error("Failed to get project ID");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        setIsSubmitting(false);
      }
    },
    [description, githubToken, router]
  );

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <div className="relative">
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setError(null);
          }}
          placeholder="Describe your project in plain English..."
          rows={5}
          className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 resize-none transition-all"
          disabled={isSubmitting}
        />
        <div className="absolute bottom-3 right-3 text-xs text-muted-foreground/50">
          {description.length} chars
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !description.trim()}
        className="w-full py-3 bg-foreground text-background font-semibold rounded-xl hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isSubmitting ? "Starting generation..." : "Generate Architecture"}
      </button>
    </form>
  );
}
