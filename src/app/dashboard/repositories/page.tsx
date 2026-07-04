"use client";

import { useState } from "react";
import {
  Box,
  CheckCircle2,
  GitBranch as Github,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import type { RepositoryAnalysis } from "@/types";

const MOCK_REPOS = [
  {
    id: "1",
    name: "web-app",
    fullName: "acme/web-app",
    language: "TypeScript",
    stars: 142,
    analyzed: true,
  },
  {
    id: "2",
    name: "api-service",
    fullName: "acme/api-service",
    language: "Go",
    stars: 89,
    analyzed: false,
  },
  {
    id: "3",
    name: "mobile-backend",
    fullName: "acme/mobile-backend",
    language: "Python",
    stars: 56,
    analyzed: true,
  },
];

export default function RepositoriesPage() {
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<RepositoryAnalysis | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);

  async function analyzeRepo(repoId: string, repoName: string) {
    setAnalyzing(repoId);
    setSelectedRepo(repoId);

    try {
      const res = await fetch("/api/repositories/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: repoName,
          fullName: `acme/${repoName}`,
          language: "TypeScript",
          files: [
            "package.json",
            "package-lock.json",
            "next.config.ts",
            "Dockerfile",
            "docker-compose.yml",
            "src/app/layout.tsx",
          ],
          packageJson: {
            dependencies: { next: "^15.0.0", react: "^19.0.0" },
            devDependencies: { typescript: "^5.0.0" },
            scripts: { dev: "next dev", build: "next build", start: "next start" },
            engines: { node: ">=20" },
          },
        }),
      });
      const data = await res.json();
      setAnalysis(data.analysis);
    } finally {
      setAnalyzing(null);
    }
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Repositories"
          description="Connect GitHub and analyze your codebase"
          action={
            <Button className="rounded-full">
              <Github className="mr-2 h-4 w-4" />
              Connect GitHub
            </Button>
          }
        />
      </AnimatedContainer>

      <div className="grid gap-6 lg:grid-cols-2">
        <AnimatedContainer delay={0.1}>
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold">Connected Repositories</h2>
            <div className="mt-4 space-y-3">
              {MOCK_REPOS.map((repo) => (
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
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant="secondary" className="text-[10px] h-5">
                          {repo.language}
                        </Badge>
                        {repo.analyzed && (
                          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <CheckCircle2 className="h-3 w-3" />
                            Analyzed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    disabled={analyzing === repo.id}
                    onClick={() => analyzeRepo(repo.id, repo.name)}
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
              ))}
            </div>
          </GlassCard>
        </AnimatedContainer>

        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold">Analysis Results</h2>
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
                  <p className="text-xs font-medium text-muted-foreground mb-2">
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
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    Recommendations
                  </p>
                  <ul className="space-y-1.5">
                    {analysis.recommendations.map((rec, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex gap-2">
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
