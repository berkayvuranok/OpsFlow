"use client";

import { useState } from "react";
import { Download, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlassCard } from "@/components/shared/glass-card";
import { CodeViewer } from "@/components/shared/code-viewer";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { INFRASTRUCTURE_TYPES } from "@/lib/constants";
import type { GeneratedAsset } from "@/types";

export default function InfrastructurePage() {
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("DOCKERFILE");

  async function generateAll() {
    setLoading(true);
    try {
      const res = await fetch("/api/infrastructure/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          framework: "Next.js",
          appName: "web-app",
          generateAll: true,
        }),
      });
      const data = await res.json();
      setAssets(data.assets);
      setActiveTab(data.assets[0]?.type ?? "DOCKERFILE");
    } finally {
      setLoading(false);
    }
  }

  async function generateSingle(type: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/infrastructure/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, framework: "Next.js", appName: "web-app" }),
      });
      const data = await res.json();
      setAssets((prev) => {
        const filtered = prev.filter((a) => a.type !== type);
        return [...filtered, data.asset];
      });
      setActiveTab(type);
    } finally {
      setLoading(false);
    }
  }

  const activeAsset = assets.find((a) => a.type === activeTab);

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Infrastructure Generator"
          description="Auto-generate Docker, Kubernetes, Terraform, and Nginx configs"
          action={
            <Button
              className="rounded-full"
              onClick={generateAll}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Generate All
            </Button>
          }
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {INFRASTRUCTURE_TYPES.map((type) => (
            <GlassCard
              key={type.id}
              className="cursor-pointer p-4 text-center transition-all hover:border-foreground/20"
              hover
              onClick={() => generateSingle(type.id)}
            >
              <p className="text-sm font-medium">{type.label}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Click to generate
              </p>
            </GlassCard>
          ))}
        </div>
      </AnimatedContainer>

      {assets.length > 0 && (
        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                {assets.map((asset) => (
                  <TabsTrigger key={asset.type} value={asset.type}>
                    {asset.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {assets.map((asset) => (
                <TabsContent key={asset.type} value={asset.type}>
                  <div className="flex justify-end mb-3">
                    <Button variant="outline" size="sm" className="rounded-full">
                      <Download className="mr-1.5 h-3.5 w-3.5" />
                      Download
                    </Button>
                  </div>
                  <CodeViewer
                    code={asset.content}
                    filename={asset.name}
                  />
                </TabsContent>
              ))}
            </Tabs>
          </GlassCard>
        </AnimatedContainer>
      )}

      {!assets.length && !loading && (
        <GlassCard className="p-12 text-center">
          <p className="text-muted-foreground">
            Click &quot;Generate All&quot; or select a config type to get started.
          </p>
        </GlassCard>
      )}
    </div>
  );
}
