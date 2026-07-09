import { NextResponse } from "next/server";
import { githubService } from "@/services/github-service";
import {
  clearOAuthState,
  getOAuthState,
  setGitHubToken,
} from "@/lib/github-session";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  if (error) {
    return NextResponse.redirect(
      new URL("/dashboard/repositories?error=github_denied", request.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/dashboard/repositories?error=no_code", request.url)
    );
  }

  const savedState = await getOAuthState();
  const returnedState = searchParams.get("state");

  if (!savedState || savedState !== returnedState) {
    return NextResponse.redirect(
      new URL("/dashboard/repositories?error=invalid_state", request.url)
    );
  }

  try {
    const token = await githubService.exchangeCodeForToken(code);
    await setGitHubToken(token);
    await clearOAuthState();

    return NextResponse.redirect(
      new URL("/dashboard/repositories?connected=true", request.url)
    );
  } catch {
    return NextResponse.redirect(
      new URL("/dashboard/repositories?error=token_exchange", request.url)
    );
  }
}
