"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface ProjectFormProps {
  githubToken: string;
}

export function ProjectForm({ githubToken }: ProjectFormProps) {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (!description.trim()) {
        setError("Please describe your project");
        return;
      }

      if (description.trim().length < 20) {
        setError("Please provide a more detailed description (at least 20 characters)");
        return;
      }

      // Navigate to generate page with description + token as query params
      const params = new URLSearchParams({
        desc: description.trim(),
        token: githubToken,
      });
      router.push(`/generate?${params.toString()}`);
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
        disabled={!description.trim()}
        className="w-full py-3 bg-foreground text-background font-semibold rounded-xl hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        Generate Architecture
      </button>
    </form>
  );
}
