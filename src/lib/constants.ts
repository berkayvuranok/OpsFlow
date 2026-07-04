import type { CloudProviderInfo, NavItem } from "@/types";

export const APP_NAME = "OpsPilot AI";
export const APP_DESCRIPTION =
  "AI-powered DevOps assistant for enterprise-grade infrastructure deployment";

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: "LayoutDashboard",
    description: "Platform overview and quick actions",
  },
  {
    title: "Repositories",
    href: "/dashboard/repositories",
    icon: "GitBranch",
    description: "Connect and analyze GitHub repositories",
  },
  {
    title: "Infrastructure",
    href: "/dashboard/infrastructure",
    icon: "Server",
    description: "Generate Docker, K8s, Terraform configs",
  },
  {
    title: "CI/CD",
    href: "/dashboard/cicd",
    icon: "Workflow",
    description: "Build production-ready pipelines",
  },
  {
    title: "Deployment",
    href: "/dashboard/deployment",
    icon: "Cloud",
    description: "Deploy to AWS, Azure, GCP, DigitalOcean",
  },
  {
    title: "Security",
    href: "/dashboard/security",
    icon: "Shield",
    description: "Trivy scans, secret detection, scoring",
  },
  {
    title: "Monitoring",
    href: "/dashboard/monitoring",
    icon: "Activity",
    description: "Prometheus, Grafana, Loki, Tempo",
  },
  {
    title: "AI Chat",
    href: "/dashboard/chat",
    icon: "MessageSquare",
    description: "Ask anything about DevOps",
  },
  {
    title: "Costs",
    href: "/dashboard/costs",
    icon: "DollarSign",
    description: "Estimate and optimize cloud costs",
  },
  {
    title: "Logs",
    href: "/dashboard/logs",
    icon: "Terminal",
    description: "Live container and pod logs",
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: "BarChart3",
    description: "DORA metrics and deployment insights",
  },
  {
    title: "Architecture",
    href: "/dashboard/architecture",
    icon: "Network",
    description: "Infrastructure diagrams",
  },
];

export const CLOUD_PROVIDERS: CloudProviderInfo[] = [
  {
    id: "AWS",
    name: "Amazon Web Services",
    description: "ECS, EKS, Lambda, RDS, S3",
    services: ["ECS", "EKS", "Lambda", "RDS", "S3", "CloudFront"],
  },
  {
    id: "AZURE",
    name: "Microsoft Azure",
    description: "AKS, App Service, Container Instances",
    services: ["AKS", "App Service", "ACR", "Cosmos DB", "Blob Storage"],
  },
  {
    id: "GCP",
    name: "Google Cloud Platform",
    description: "GKE, Cloud Run, Cloud Functions",
    services: ["GKE", "Cloud Run", "Cloud Functions", "Cloud SQL", "GCS"],
  },
  {
    id: "DIGITALOCEAN",
    name: "DigitalOcean",
    description: "DOKS, App Platform, Droplets",
    services: ["DOKS", "App Platform", "Droplets", "Spaces", "Managed DB"],
  },
];

export const INFRASTRUCTURE_TYPES = [
  { id: "DOCKERFILE", label: "Dockerfile", icon: "Box" },
  { id: "DOCKER_COMPOSE", label: "Docker Compose", icon: "Layers" },
  { id: "KUBERNETES", label: "Kubernetes", icon: "Hexagon" },
  { id: "HELM", label: "Helm Charts", icon: "Ship" },
  { id: "TERRAFORM", label: "Terraform", icon: "Blocks" },
  { id: "NGINX", label: "Nginx Config", icon: "Globe" },
] as const;

export const CICD_TYPES = [
  { id: "GITHUB_ACTIONS", label: "GitHub Actions", icon: "Github" },
  { id: "GITLAB_CI", label: "GitLab CI", icon: "Gitlab" },
  { id: "AZURE_PIPELINES", label: "Azure Pipelines", icon: "Azure" },
  { id: "JENKINS", label: "Jenkins", icon: "Cog" },
] as const;

export const MONITORING_TYPES = [
  { id: "PROMETHEUS", label: "Prometheus", icon: "Gauge" },
  { id: "GRAFANA", label: "Grafana", icon: "LineChart" },
  { id: "LOKI", label: "Loki", icon: "ScrollText" },
  { id: "TEMPO", label: "Tempo", icon: "Timer" },
] as const;

export const SAMPLE_PROMPTS = [
  "Deploy my React app to Kubernetes",
  "Optimize my Dockerfile for production",
  "Reduce AWS costs for my ECS cluster",
  "Generate a GitHub Actions CI/CD pipeline",
  "Set up monitoring with Prometheus and Grafana",
];
