"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import type { LogEntry } from "@/types";
import { cn } from "@/lib/utils";

const LEVEL_COLORS = {
  info: "text-blue-600 bg-blue-50",
  warn: "text-amber-600 bg-amber-50",
  error: "text-red-600 bg-red-50",
  debug: "text-gray-600 bg-gray-50",
};

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [streaming, setStreaming] = useState(true);
  const [source, setSource] = useState("container");

  useEffect(() => {
    fetchLogs();
    if (!streaming) return;

    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, [streaming, source]);

  async function fetchLogs() {
    const res = await fetch(`/api/logs?source=${source}`);
    const data = await res.json();
    setLogs(data.logs);
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Logs"
          description="Live container, pod, and application logs"
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setStreaming(!streaming)}
              >
                {streaming ? (
                  <>
                    <Pause className="mr-1.5 h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-1.5 h-3.5 w-3.5" />
                    Resume
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={fetchLogs}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          }
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <GlassCard className="overflow-hidden">
          <Tabs value={source} onValueChange={setSource}>
            <div className="border-b border-border/60 px-4 pt-4">
              <TabsList>
                <TabsTrigger value="container">Container Logs</TabsTrigger>
                <TabsTrigger value="pod">Pod Logs</TabsTrigger>
                <TabsTrigger value="application">Application</TabsTrigger>
              </TabsList>
            </div>
            {["container", "pod", "application"].map((tab) => (
              <TabsContent key={tab} value={tab} className="m-0">
                <div className="max-h-[600px] overflow-y-auto bg-[#0a0a0a] p-4 font-mono text-[13px]">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex gap-3 py-1 hover:bg-white/[0.02]"
                    >
                      <span className="shrink-0 text-white/30">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      <Badge
                        className={cn(
                          "shrink-0 h-5 text-[10px] uppercase",
                          LEVEL_COLORS[log.level]
                        )}
                      >
                        {log.level}
                      </Badge>
                      <span className="shrink-0 text-white/40">
                        [{log.source}]
                      </span>
                      <span className="text-white/80">{log.message}</span>
                    </div>
                  ))}
                  {streaming && (
                    <div className="mt-2 flex items-center gap-2 text-white/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                      Streaming live...
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </GlassCard>
      </AnimatedContainer>
    </div>
  );
}
