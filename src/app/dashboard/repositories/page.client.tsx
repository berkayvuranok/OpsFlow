"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Box,
  CheckCircle2,
  GitBranch,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import type { RepositoryAnalysis } from "@/types";

interface Repo {
  id: string;
  name: string;
  fullName: string;
  language: string | null;
  stars: number;
  defaultBranch: string;
  private: boolean;
}

export default function RepositoriesPage() {
  const searchParams = useSearchParams();
  const [repos, setRepos] = useState<Repo[]>([]);
  const [connected, setConnected] = useState(false);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<RepositoryAnalysis | null>(null);
  const [analysisSource, setAnalysisSource] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchRepos = useCallback(async () => {
    setLoadingRepos(true);
    try {
      const res = await fetch("/api/github/repos");
      const data = await res.json();
      setConnected(data.connected);
      setRepos(data.repos ?? []);
    } finally {
      setLoadingRepos(false);
    }
  }, []);

  useEffect(() => {
    fetchRepos();
  }, [fetchRepos]);

  useEffect(() => {
    if (searchParams.get("connected") === "true") {
      setStatusMessage("GitHub connected successfully!");
      fetchRepos();
    }
    const error = searchParams.get("error");
    if (error) {
      setStatusMessage(`Connection failed: ${error.replace(/_/g, " ")}`);
    }
  }, [searchParams, fetchRepos]);

  async function analyzeRepo(repo: Repo) {
    setAnalyzing(repo.id);
    try {
      const res = await fetch("/api/github/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: repo.name,
          fullName: repo.fullName,
          language: repo.language,
        }),
      });
      const data = await res.json();
      setAnalysis(data.analysis);
      setAnalysisSource(data.source);
    } finally {
      setAnalyzing(null);
    }
  }

  function connectGitHub() {
    window.location.href = "/api/github/connect";
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Repositories"
          description="Connect GitHub and analyze your codebase"
          action={
            connected ? (
              <div className="flex gap-2">
                <Badge variant="secondary" className="h-9 px-3">
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  GitHub Connected
                </Badge>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={fetchRepos}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              </div>
            ) : (
              <Button className="rounded-full" onClick={connectGitHub}>
                <GitBranch className="mr-2 h-4 w-4" />
                Connect GitHub
              </Button>
            )
          }
        />
      </AnimatedContainer>

      {statusMessage && (
        <AnimatedContainer>
          <div className="rounded-xl border border-border/60 bg-foreground/[0.03] px-4 py-3 text-sm">
            {statusMessage}
          </div>
        </AnimatedContainer>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <AnimatedContainer delay={0.1}>
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold">
              {connected ? "Your Repositories" : "Connected Repositories"}
            </h2>
            <div className="mt-4 space-y-3">
              {loadingRepos ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : repos.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {connected
                    ? "No repositories found."
                    : "Connect GitHub to import your repositories."}
                </p>
              ) : (
                repos.map((repo) => (
                  <div
                    key={repo.id}
                    className="flex items-center justify-between rounded-xl border border-border/40 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground/5">
                        <Box className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{repo.fullName}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          {repo.language && (
                            <Badge variant="secondary" className="h-5 text-[10px]">
                              {repo.language}
                            </Badge>
                          )}
                          {repo.private && (
                            <Badge variant="outline" className="h-5 text-[10px]">
                              Private
                            </Badge>
                          )}
                          <span className="text-[10px] text-muted-foreground">
                            ★ {repo.stars}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={analyzing === repo.id}
                      onClick={() => analyzeRepo(repo)}
                    >
                      {analyzing === repo.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <>
                          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                          Analyze
                        </>
                      )}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </AnimatedContainer>

        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Analysis Results</h2>
              {analysisSource && (
                <Badge variant="secondary" className="text-[10px]">
                  {analysisSource === "github" ? "Live from GitHub" : "Local"}
                </Badge>
              )}
            </div>
            {!analysis ? (
              <p className="mt-8 text-center text-sm text-muted-foreground">
                Select a repository and click Analyze to detect frameworks,
                runtimes, and Docker support.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Framework", value: analysis.framework },
                    { label: "Runtime", value: analysis.runtime },
                    { label: "Package Manager", value: analysis.packageManager },
                    { label: "Language", value: analysis.language },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-foreground/[0.03] p-3"
                    >
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {item.value ?? "Unknown"}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Docker Support
                  </p>
                  <div className="flex gap-2">
                    {[
                      { label: "Dockerfile", ok: analysis.dockerSupport.hasDockerfile },
                      { label: "Compose", ok: analysis.dockerSupport.hasDockerCompose },
                      { label: ".dockerignore", ok: analysis.dockerSupport.hasDockerIgnore },
                    ].map((d) => (
                      <Badge
                        key={d.label}
                        variant={d.ok ? "default" : "secondary"}
                        className="text-[10px]"
                      >
                        {d.label} {d.ok ? "✓" : "✗"}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Recommendations
                  </p>
                  <ul className="space-y-1.5">
                    {analysis.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-2 text-xs text-muted-foreground">
                        <span className="text-foreground">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </GlassCard>
        </AnimatedContainer>
      </div>
    </div>
  );
}
