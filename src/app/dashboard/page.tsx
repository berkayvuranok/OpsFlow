"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Cloud,
  GitBranch,
  MessageSquare,
  Rocket,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { GlassCard } from "@/components/shared/glass-card";
import {
  AnimatedContainer,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/animated-container";
import { PageHeader } from "@/components/shared/page-header";
import { NAV_ITEMS } from "@/lib/constants";

const recentActivity = [
  { action: "Repository analyzed", target: "acme/web-app", time: "2 min ago" },
  { action: "Dockerfile generated", target: "acme/web-app", time: "5 min ago" },
  { action: "Security scan completed", target: "Score: 87/100", time: "12 min ago" },
  { action: "Deployed to AWS EKS", target: "production", time: "1 hour ago" },
];

const quickActions = [
  { title: "Analyze Repository", href: "/dashboard/repositories", icon: GitBranch },
  { title: "Generate Infrastructure", href: "/dashboard/infrastructure", icon: Cloud },
  { title: "Run Security Scan", href: "/dashboard/security", icon: Shield },
  { title: "Ask AI Assistant", href: "/dashboard/chat", icon: MessageSquare },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <AnimatedContainer>
        <PageHeader
          title="Overview"
          description="Your DevOps command center"
          action={
            <Link href="/dashboard/repositories">
              <Button className="rounded-full">
                <Rocket className="mr-2 h-4 w-4" />
                New Deployment
              </Button>
            </Link>
          }
        />
      </AnimatedContainer>

      <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <StatCard
            title="Repositories"
            value={12}
            description="Connected via GitHub"
            icon={GitBranch}
            trend={{ value: 8, label: "this month" }}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Deployments"
            value={47}
            description="Last 30 days"
            icon={Cloud}
            trend={{ value: 23, label: "vs last month" }}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Security Score"
            value="87"
            description="Average across repos"
            icon={Shield}
            trend={{ value: 5, label: "improvement" }}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            title="Uptime"
            value="99.97%"
            description="Production environments"
            icon={Activity}
            trend={{ value: 0.02, label: "this week" }}
          />
        </StaggerItem>
      </StaggerContainer>

      <div className="grid gap-6 lg:grid-cols-3">
        <AnimatedContainer delay={0.2} className="lg:col-span-2">
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold">Recent Activity</h2>
            <div className="mt-4 space-y-4">
              {recentActivity.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between border-b border-border/40 pb-4 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{item.action}</p>
                    <p className="text-xs text-muted-foreground">{item.target}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.time}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </AnimatedContainer>

        <AnimatedContainer delay={0.3}>
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold">Quick Actions</h2>
            <div className="mt-4 space-y-2">
              {quickActions.map((action) => (
                <Link key={action.href} href={action.href}>
                  <div className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-foreground/5">
                    <div className="flex items-center gap-3">
                      <action.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{action.title}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          </GlassCard>
        </AnimatedContainer>
      </div>

      <AnimatedContainer delay={0.4}>
        <GlassCard className="p-6">
          <h2 className="text-base font-semibold">Platform Modules</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {NAV_ITEMS.slice(1).map((item) => (
              <Link key={item.href} href={item.href}>
                <div className="rounded-xl border border-border/40 p-4 transition-all hover:border-border hover:bg-foreground/[0.02]">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </GlassCard>
      </AnimatedContainer>
    </div>
  );
}
