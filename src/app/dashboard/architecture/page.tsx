"use client";

import { useState } from "react";
import { Download, Loader2, Network, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import ReactMarkdown from "react-markdown";

export default function ArchitecturePage() {
  const [diagram, setDiagram] = useState("");
  const [loading, setLoading] = useState(false);
  const [appName, setAppName] = useState("web-app");
  const [hasDatabase, setHasDatabase] = useState(true);
  const [hasCache, setHasCache] = useState(true);
  const [hasCDN, setHasCDN] = useState(true);

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/architecture/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appName,
          provider: "AWS",
          hasDatabase,
          hasCache,
          hasCDN,
        }),
      });
      const data = await res.json();
      setDiagram(data.asset.content);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Architecture Visualization"
          description="Generate beautiful infrastructure diagrams"
          action={
            <Button
              className="rounded-full"
              onClick={generate}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Generate Diagram
            </Button>
          }
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <GlassCard className="p-6">
          <h2 className="text-base font-semibold mb-4">Configuration</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="appName">Application Name</Label>
              <Input
                id="appName"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/40 p-4">
              <Label htmlFor="db">Database</Label>
              <Switch
                id="db"
                checked={hasDatabase}
                onCheckedChange={setHasDatabase}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/40 p-4">
              <Label htmlFor="cache">Redis Cache</Label>
              <Switch
                id="cache"
                checked={hasCache}
                onCheckedChange={setHasCache}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/40 p-4">
              <Label htmlFor="cdn">CDN</Label>
              <Switch
                id="cdn"
                checked={hasCDN}
                onCheckedChange={setHasCDN}
              />
            </div>
          </div>
        </GlassCard>
      </AnimatedContainer>

      {diagram ? (
        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Network className="h-4 w-4" />
                <h2 className="text-base font-semibold">
                  {appName} Architecture
                </h2>
              </div>
              <Button variant="outline" size="sm" className="rounded-full">
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Export
              </Button>
            </div>
            <div className="prose prose-sm prose-neutral max-w-none rounded-xl bg-foreground/[0.02] p-6">
              <ReactMarkdown>{diagram}</ReactMarkdown>
            </div>
          </GlassCard>
        </AnimatedContainer>
      ) : (
        <GlassCard className="p-12 text-center">
          <Network className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">
            Configure your architecture and click Generate to create a diagram.
          </p>
        </GlassCard>
      )}
    </div>
  );
}
