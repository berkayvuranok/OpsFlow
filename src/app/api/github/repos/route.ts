import { NextResponse } from "next/server";
import { githubService } from "@/services/github-service";
import { getGitHubToken } from "@/lib/github-session";

export async function GET() {
  const token = await getGitHubToken();

  if (!token) {
    return NextResponse.json({ connected: false, repos: [] });
  }

  if (!githubService.isConfigured()) {
    return NextResponse.json(
      { error: "GitHub OAuth not configured" },
      { status: 503 }
    );
  }

  try {
    const repos = await githubService.listRepos(token);
    return NextResponse.json({
      connected: true,
      repos: repos.map((r) => ({
        id: String(r.id),
        name: r.name,
        fullName: r.full_name,
        url: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        defaultBranch: r.default_branch,
        private: r.private,
      })),
    });
  } catch {
    return NextResponse.json(
      { connected: false, error: "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}
