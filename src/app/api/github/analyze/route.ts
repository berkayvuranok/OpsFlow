import { NextResponse } from "next/server";
import { githubService } from "@/services/github-service";
import { repositoryAnalyzer } from "@/services/repository-analyzer";
import { getGitHubToken } from "@/lib/github-session";

export async function POST(request: Request) {
  const token = await getGitHubToken();
  const body = await request.json();

  if (token && githubService.isConfigured() && body.fullName) {
    try {
      const repoData = await githubService.analyzeRepo(token, body.fullName);
      const analysis = repositoryAnalyzer.analyze({
        name: repoData.name,
        fullName: repoData.fullName,
        language: repoData.language,
        files: repoData.files,
        packageJson: repoData.packageJson,
      });
      return NextResponse.json({ analysis, source: "github" });
    } catch {
      /* fall through to local analysis */
    }
  }

  const analysis = repositoryAnalyzer.analyze(body);
  return NextResponse.json({ analysis, source: "local" });
}
