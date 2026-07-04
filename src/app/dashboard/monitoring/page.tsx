"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlassCard } from "@/components/shared/glass-card";
import { CodeViewer } from "@/components/shared/code-viewer";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { MONITORING_TYPES } from "@/lib/constants";
import type { GeneratedAsset } from "@/types";

export default function MonitoringPage() {
  const [configs, setConfigs] = useState<GeneratedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("");

  async function generateAll() {
    setLoading(true);
    try {
      const res = await fetch("/api/monitoring/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName: "web-app", generateAll: true }),
      });
      const data = await res.json();
      setConfigs(data.assets);
      setActiveTab(data.assets[0]?.type ?? "");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Monitoring"
          description="Prometheus, Grafana, Loki, and Tempo configurations"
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
              Generate Stack
            </Button>
          }
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MONITORING_TYPES.map((type) => (
            <GlassCard key={type.id} className="p-6" hover>
              <h3 className="text-sm font-semibold">{type.label}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {type.id === "PROMETHEUS" && "Metrics collection & alerting"}
                {type.id === "GRAFANA" && "Visualization dashboards"}
                {type.id === "LOKI" && "Log aggregation & querying"}
                {type.id === "TEMPO" && "Distributed tracing"}
              </p>
            </GlassCard>
          ))}
        </div>
      </AnimatedContainer>

      {configs.length > 0 && (
        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                {configs.map((c) => (
                  <TabsTrigger key={c.type} value={c.type}>
                    {c.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {configs.map((c) => (
                <TabsContent key={c.type} value={c.type}>
                  <CodeViewer code={c.content} filename={c.name} />
                </TabsContent>
              ))}
            </Tabs>
          </GlassCard>
        </AnimatedContainer>
      )}
    </div>
  );
}
