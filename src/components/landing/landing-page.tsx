"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Cloud,
  MessageSquare,
  Server,
  Shield,
  Workflow,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/shared/glass-card";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";

const features = [
  {
    icon: Server,
    title: "Repository Analysis",
    description:
      "Connect GitHub, detect frameworks, runtimes, and Docker support automatically.",
  },
  {
    icon: Cloud,
    title: "Infrastructure Generator",
    description:
      "Generate Dockerfiles, Kubernetes YAML, Helm charts, Terraform, and Nginx configs.",
  },
  {
    icon: Workflow,
    title: "CI/CD Builder",
    description:
      "Production-ready pipelines for GitHub Actions, GitLab CI, Azure, and Jenkins.",
  },
  {
    icon: Shield,
    title: "Security Scanning",
    description:
      "Trivy scans, secret detection, dependency audits, and security scoring.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Monitoring",
    description:
      "DORA metrics, Prometheus, Grafana, Loki, and Tempo dashboards.",
  },
  {
    icon: MessageSquare,
    title: "AI DevOps Chat",
    description:
      "Ask anything — deploy to Kubernetes, optimize Dockerfiles, reduce cloud costs.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b border-border/40 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground">
              <Zap className="h-4 w-4 text-background" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              {APP_NAME}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="rounded-full px-5">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-foreground/[0.03] via-transparent to-transparent" />
        <div className="relative mx-auto max-w-6xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-foreground/[0.03] px-4 py-1.5 text-xs font-medium text-muted-foreground">
              <Zap className="h-3 w-3" />
              AI-Powered DevOps Platform
            </div>
            <h1 className="mx-auto max-w-4xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Deploy with
              <br />
              <span className="text-muted-foreground">enterprise confidence</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
              {APP_DESCRIPTION}. Generate infrastructure, build CI/CD pipelines,
              scan for security issues, and deploy to any cloud — all powered by AI.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup">
                <Button size="lg" className="h-12 rounded-full px-8 text-base">
                  Start for free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 rounded-full px-8 text-base"
                >
                  View demo
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Dashboard preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto mt-20 max-w-5xl"
          >
            <GlassCard className="overflow-hidden p-1">
              <div className="rounded-xl bg-[#0a0a0a] p-6 text-left">
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="ml-2 text-xs text-white/40">opspilot dashboard</span>
                </div>
                <pre className="text-[13px] leading-relaxed text-white/80">
{`$ opspilot analyze --repo my-react-app
✓ Framework detected: Next.js 15
✓ Runtime: Node.js 20 LTS
✓ Package manager: npm

$ opspilot generate --type kubernetes
✓ Generated deployment.yaml
✓ Generated service.yaml
✓ Generated ingress.yaml

$ opspilot deploy --provider aws --env production
✓ Deployed to EKS cluster (3 replicas)
✓ Health checks passing`}
                </pre>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border/40 bg-[#fafafa] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need to ship
            </h2>
            <p className="mt-4 text-muted-foreground">
              From code analysis to production deployment — one platform.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <GlassCard className="h-full p-6" hover>
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/5">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to deploy smarter?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Join developers shipping faster with AI-powered DevOps.
          </p>
          <Link href="/signup" className="mt-8 inline-block">
            <Button size="lg" className="h-12 rounded-full px-8">
              Get started free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="mx-auto max-w-6xl px-6 text-center text-sm text-muted-foreground">
          © 2026 {APP_NAME}. Built for developers who ship.
        </div>
      </footer>
    </div>
  );
}
