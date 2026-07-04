"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { CLOUD_PROVIDERS } from "@/lib/constants";
import type { CloudProvider } from "@/types";

const DEPLOYMENTS = [
  { name: "web-app", provider: "AWS" as CloudProvider, status: "SUCCESS", env: "production" },
  { name: "api-service", provider: "GCP" as CloudProvider, status: "IN_PROGRESS", env: "staging" },
  { name: "worker", provider: "AZURE" as CloudProvider, status: "SUCCESS", env: "production" },
];

export default function DeploymentPage() {
  const [deploying, setDeploying] = useState<CloudProvider | null>(null);
  const [selected, setSelected] = useState<CloudProvider | null>(null);

  async function deploy(provider: CloudProvider) {
    setDeploying(provider);
    setSelected(provider);
    await new Promise((r) => setTimeout(r, 2000));
    setDeploying(null);
  }

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Cloud Deployment"
          description="Deploy to AWS, Azure, GCP, or DigitalOcean"
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CLOUD_PROVIDERS.map((provider) => (
            <GlassCard
              key={provider.id}
              className={`p-6 cursor-pointer transition-all ${
                selected === provider.id ? "ring-2 ring-foreground" : ""
              }`}
              hover
              onClick={() => setSelected(provider.id)}
            >
              <h3 className="text-sm font-semibold">{provider.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {provider.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {provider.services.slice(0, 3).map((s) => (
                  <Badge key={s} variant="secondary" className="text-[10px]">
                    {s}
                  </Badge>
                ))}
              </div>
              <Button
                size="sm"
                className="mt-4 w-full rounded-full"
                onClick={(e) => {
                  e.stopPropagation();
                  deploy(provider.id);
                }}
                disabled={deploying === provider.id}
              >
                {deploying === provider.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>
                    <Rocket className="mr-1.5 h-3.5 w-3.5" />
                    Deploy
                  </>
                )}
              </Button>
            </GlassCard>
          ))}
        </div>
      </AnimatedContainer>

      <AnimatedContainer delay={0.2}>
        <GlassCard className="p-6">
          <h2 className="text-base font-semibold">Recent Deployments</h2>
          <div className="mt-4 space-y-3">
            {DEPLOYMENTS.map((d) => (
              <div
                key={d.name}
                className="flex items-center justify-between rounded-xl border border-border/40 p-4"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      d.status === "SUCCESS"
                        ? "text-foreground"
                        : "text-muted-foreground animate-pulse"
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.provider} · {d.env}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={d.status === "SUCCESS" ? "default" : "secondary"}
                >
                  {d.status}
                </Badge>
              </div>
            ))}
          </div>
        </GlassCard>
      </AnimatedContainer>
    </div>
  );
}
