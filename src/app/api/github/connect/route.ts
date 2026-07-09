import { NextResponse } from "next/server";
import { githubService } from "@/services/github-service";
import {
  generateState,
  setOAuthState,
} from "@/lib/github-session";

export async function GET() {
  if (!githubService.isConfigured()) {
    return NextResponse.json(
      {
        error: "GitHub OAuth not configured",
        hint: "Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in environment variables",
      },
      { status: 503 }
    );
  }

  const state = generateState();
  await setOAuthState(state);

  const url = githubService.getAuthorizationUrl(state);
  return NextResponse.redirect(url);
}
