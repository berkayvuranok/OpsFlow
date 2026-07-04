"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DollarSign, Lightbulb, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { AnimatedContainer } from "@/components/shared/animated-container";
import { CLOUD_PROVIDERS } from "@/lib/constants";
import type { CostEstimate } from "@/types";

export default function CostsPage() {
  const [estimates, setEstimates] = useState<CostEstimate[]>([]);
  const [selected, setSelected] = useState<CostEstimate | null>(null);

  useEffect(() => {
    fetch("/api/costs/estimate")
      .then((r) => r.json())
      .then((data) => {
        setEstimates(data.estimates);
        setSelected(data.estimates[0]);
      });
  }, []);

  const chartData = estimates.map((e) => ({
    name: e.provider,
    cost: e.monthlyEstimate,
  }));

  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Cost Dashboard"
          description="Estimate cloud costs and find optimization opportunities"
        />
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <GlassCard className="p-6">
          <h2 className="text-base font-semibold mb-4">
            Monthly Cost Comparison
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} unit="$" />
                <Tooltip
                  formatter={(value) => [`$${value}`, "Monthly"]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e5e5",
                  }}
                />
                <Bar dataKey="cost" fill="#0a0a0a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </AnimatedContainer>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {estimates.map((estimate, i) => {
          const provider = CLOUD_PROVIDERS.find((p) => p.id === estimate.provider);
          return (
            <AnimatedContainer key={estimate.provider} delay={0.15 + i * 0.05}>
              <GlassCard
                className={`p-5 cursor-pointer ${
                  selected?.provider === estimate.provider
                    ? "ring-2 ring-foreground"
                    : ""
                }`}
                hover
                onClick={() => setSelected(estimate)}
              >
                <p className="text-xs text-muted-foreground">
                  {provider?.name}
                </p>
                <p className="mt-1 text-2xl font-semibold">
                  ${estimate.monthlyEstimate}
                  <span className="text-xs text-muted-foreground">/mo</span>
                </p>
              </GlassCard>
            </AnimatedContainer>
          );
        })}
      </div>

      {selected && (
        <div className="grid gap-6 lg:grid-cols-2">
          <AnimatedContainer delay={0.2}>
            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="h-4 w-4" />
                <h2 className="text-base font-semibold">Cost Breakdown</h2>
              </div>
              <div className="space-y-3">
                {Object.entries(selected.breakdown).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm capitalize text-muted-foreground">
                      {key}
                    </span>
                    <span className="text-sm font-medium">${value}</span>
                  </div>
                ))}
                <div className="border-t border-border/40 pt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold">Total</span>
                  <span className="text-sm font-semibold">
                    ${selected.monthlyEstimate}/mo
                  </span>
                </div>
              </div>
            </GlassCard>
          </AnimatedContainer>

          <AnimatedContainer delay={0.25}>
            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="h-4 w-4" />
                <h2 className="text-base font-semibold">Recommendations</h2>
              </div>
              <ul className="space-y-3">
                {selected.recommendations.map((rec, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <TrendingDown className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                    <span className="text-muted-foreground">{rec}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </AnimatedContainer>
        </div>
      )}
    </div>
  );
}
