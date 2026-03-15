import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");

  if (!code) {
    // Redirect to GitHub OAuth authorize URL
    const clientId = process.env.GITHUB_CLIENT_ID;
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/github/auth`;
    const scope = "repo";

    const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
    githubAuthUrl.searchParams.set("client_id", clientId || "");
    githubAuthUrl.searchParams.set("redirect_uri", redirectUri);
    githubAuthUrl.searchParams.set("scope", scope);

    return Response.redirect(githubAuthUrl.toString());
  }

  // Exchange code for access token
  try {
    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        }),
      }
    );

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}?error=github_auth_failed`
      );
    }

    // Redirect back to app with token in hash (client-side only)
    return Response.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}?github_token=${tokenData.access_token}`
    );
  } catch {
    return Response.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}?error=github_auth_failed`
    );
  }
}
