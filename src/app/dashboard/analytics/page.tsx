"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GlassCard } from "@/components/shared/glass-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  AnimatedContainer,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/animated-container";
import { Clock, GitPullRequest, RotateCcw, Zap } from "lucide-react";

const deploymentTrend = [
  { week: "W1", deployments: 8, failures: 1 },
  { week: "W2", deployments: 12, failures: 0 },
  { week: "W3", deployments: 10, failures: 2 },
  { week: "W4", deployments: 15, failures: 1 },
  { week: "W5", deployments: 18, failures: 0 },
  { week: "W6", deployments: 14, failures: 1 },
];

const leadTimeTrend = [
  { day: "Mon", hours: 2.4 },
  { day: "Tue", hours: 1.8 },
  { day: "Wed", hours: 2.1 },
  { day: "Thu", hours: 1.5 },
  { day: "Fri", hours: 1.2 },
  { day: "Sat", hours: 0.8 },
  { day: "Sun", hours: 1.0 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Analytics"
          description="DORA metrics and deployment insights"
        />
      </AnimatedContainer>

      <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <StatCard
            title="Deployment Frequency"
            value="4.2/day"
            description="Average over 30 days"
            icon={Zap}
            trend={{ value: 18, label: "increase" }}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Lead Time"
            value="1.6h"
            description="Commit to production"
            icon={Clock}
            trend={{ value: -22, label: "faster" }}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Failure Rate"
            value="4.8%"
            description="Of all deployments"
            icon={GitPullRequest}
            trend={{ value: -12, label: "reduction" }}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="MTTR"
            value="23m"
            description="Mean time to recovery"
            icon={RotateCcw}
            trend={{ value: -15, label: "improvement" }}
          />
        </StaggerItem>
      </StaggerContainer>

      <div className="grid gap-6 lg:grid-cols-2">
        <AnimatedContainer delay={0.2}>
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold mb-4">
              Deployment Frequency
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={deploymentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e5e5e5",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="deployments"
                    stroke="#0a0a0a"
                    fill="#0a0a0a"
                    fillOpacity={0.1}
                  />
                  <Area
                    type="monotone"
                    dataKey="failures"
                    stroke="#737373"
                    fill="#737373"
                    fillOpacity={0.1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </AnimatedContainer>

        <AnimatedContainer delay={0.25}>
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold mb-4">
              Lead Time for Changes
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={leadTimeTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit="h" />
                  <Tooltip
                    formatter={(value) => [`${value}h`, "Lead Time"]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e5e5e5",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="#0a0a0a"
                    strokeWidth={2}
                    dot={{ fill: "#0a0a0a", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </AnimatedContainer>
      </div>
    </div>
  );
}
