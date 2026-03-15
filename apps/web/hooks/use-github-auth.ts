"use client";

import { useEffect, useState, useCallback } from "react";

const STORAGE_KEY = "blueprint_github_token";

interface UseGitHubAuthResult {
  token: string | null;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
}

export function useGitHubAuth(): UseGitHubAuthResult {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Check localStorage for existing token
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setToken(stored);
    }

    // Check URL params for token from OAuth callback
    const params = new URLSearchParams(window.location.search);
    const githubToken = params.get("github_token");
    if (githubToken) {
      localStorage.setItem(STORAGE_KEY, githubToken);
      setToken(githubToken);

      // Clean URL
      const url = new URL(window.location.href);
      url.searchParams.delete("github_token");
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  const connect = useCallback(() => {
    const clientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
    const redirectUri = `${window.location.origin}/api/github/auth`;
    const scope = "repo";

    const url = new URL("https://github.com/login/oauth/authorize");
    url.searchParams.set("client_id", clientId || "");
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("scope", scope);

    window.location.href = url.toString();
  }, []);

  const disconnect = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
  }, []);

  return {
    token,
    isConnected: !!token,
    connect,
    disconnect,
  };
}
