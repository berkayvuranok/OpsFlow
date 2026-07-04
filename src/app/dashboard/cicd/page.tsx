"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlassCard } from "@/components/shared/glass-card";
import { CodeViewer } from "@/components/shared/code-viewer";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { CICD_TYPES } from "@/lib/constants";
import type { GeneratedAsset } from "@/types";

export default function CicdPage() {
  const [pipelines, setPipelines] = useState<GeneratedAsset[]>([]);
  const [loading, setLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("");

  async function generate(type: string) {
    setLoading(type);
    try {
      const res = await fetch("/api/cicd/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, appName: "web-app", branch: "main" }),
      });
      const data = await res.json();
      setPipelines((prev) => {
        const filtered = prev.filter((p) => p.type !== type);
        return [...filtered, data.asset];
      });
      setActiveTab(type);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="CI/CD Builder"
          description="Generate production-ready pipeline configurations"
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CICD_TYPES.map((type) => (
            <GlassCard key={type.id} className="p-6" hover>
              <h3 className="text-sm font-semibold">{type.label}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Build, test, deploy pipeline
              </p>
              <Button
                size="sm"
                className="mt-4 w-full rounded-full"
                onClick={() => generate(type.id)}
                disabled={loading === type.id}
              >
                {loading === type.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    Generate
                  </>
                )}
              </Button>
            </GlassCard>
          ))}
        </div>
      </AnimatedContainer>

      {pipelines.length > 0 && (
        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                {pipelines.map((p) => (
                  <TabsTrigger key={p.type} value={p.type}>
                    {p.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {pipelines.map((p) => (
                <TabsContent key={p.type} value={p.type}>
                  <CodeViewer code={p.content} filename={p.name} />
                </TabsContent>
              ))}
            </Tabs>
          </GlassCard>
        </AnimatedContainer>
      )}
    </div>
  );
}
