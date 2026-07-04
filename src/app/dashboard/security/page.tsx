"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Shield, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import type { SecurityScanResult } from "@/types";

export default function SecurityPage() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<SecurityScanResult | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);

  async function runScan() {
    setScanning(true);
    try {
      const res = await fetch("/api/security/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repositoryName: "acme/web-app" }),
      });
      const data = await res.json();
      setResult(data.result);
      setRecommendations(data.recommendations);
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Security"
          description="Trivy scans, secret detection, dependency audits"
          action={
            <Button
              className="rounded-full"
              onClick={runScan}
              disabled={scanning}
            >
              {scanning ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Shield className="mr-2 h-4 w-4" />
              )}
              Run Full Scan
            </Button>
          }
        />
      </AnimatedContainer>

      {result ? (
        <>
          <AnimatedContainer delay={0.1}>
            <GlassCard className="p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-foreground/5">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <p className="mt-4 text-5xl font-semibold tracking-tight">
                {result.score}
                <span className="text-lg text-muted-foreground">/100</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Security Score
              </p>
              <Progress value={result.score} className="mx-auto mt-4 max-w-xs" />
            </GlassCard>
          </AnimatedContainer>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Trivy Scan",
                items: [
                  { label: "Critical", count: result.trivy.critical, severity: "critical" },
                  { label: "High", count: result.trivy.high, severity: "high" },
                  { label: "Medium", count: result.trivy.medium, severity: "medium" },
                  { label: "Low", count: result.trivy.low, severity: "low" },
                ],
              },
              {
                title: "Secret Detection",
                items: [{ label: "Secrets Found", count: result.secrets.found }],
              },
              {
                title: "Dependencies",
                items: [
                  { label: "Vulnerable", count: result.dependencies.vulnerable },
                  { label: "Outdated", count: result.dependencies.outdated },
                ],
              },
              {
                title: "Docker Image",
                items: [{ label: "Issues", count: result.docker.issues }],
              },
            ].map((section, i) => (
              <AnimatedContainer key={section.title} delay={0.15 + i * 0.05}>
                <GlassCard className="p-5">
                  <h3 className="text-sm font-semibold">{section.title}</h3>
                  <div className="mt-3 space-y-2">
                    {section.items.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-muted-foreground">{item.label}</span>
                        <Badge
                          variant={item.count > 0 ? "destructive" : "secondary"}
                        >
                          {item.count}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </AnimatedContainer>
            ))}
          </div>

          {recommendations.length > 0 && (
            <AnimatedContainer delay={0.3}>
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  <h2 className="text-base font-semibold">Recommendations</h2>
                </div>
                <ul className="space-y-2">
                  {recommendations.map((rec, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-foreground font-medium">{i + 1}.</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </AnimatedContainer>
          )}
        </>
      ) : (
        <GlassCard className="p-12 text-center">
          <Shield className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">
            Run a security scan to analyze vulnerabilities, secrets, and dependencies.
          </p>
        </GlassCard>
      )}
    </div>
  );
}
