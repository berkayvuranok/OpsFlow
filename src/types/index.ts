export type CloudProvider = "AWS" | "AZURE" | "GCP" | "DIGITALOCEAN";

export type AssetType =
  | "DOCKERFILE"
  | "DOCKER_COMPOSE"
  | "KUBERNETES"
  | "HELM"
  | "TERRAFORM"
  | "NGINX"
  | "GITHUB_ACTIONS"
  | "GITLAB_CI"
  | "AZURE_PIPELINES"
  | "JENKINS"
  | "PROMETHEUS"
  | "GRAFANA"
  | "LOKI"
  | "TEMPO"
  | "ARCHITECTURE";

export interface RepositoryAnalysis {
  framework: string | null;
  packageManager: string | null;
  runtime: string | null;
  hasDocker: boolean;
  language: string | null;
  dependencies: string[];
  scripts: Record<string, string>;
  dockerSupport: {
    hasDockerfile: boolean;
    hasDockerCompose: boolean;
    hasDockerIgnore: boolean;
  };
  recommendations: string[];
}

export interface GeneratedAsset {
  type: AssetType;
  name: string;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface SecurityScanResult {
  score: number;
  trivy: { critical: number; high: number; medium: number; low: number };
  secrets: { found: number; items: string[] };
  dependencies: { vulnerable: number; outdated: number };
  docker: { issues: number; details: string[] };
}

export interface CostBreakdown {
  compute: number;
  storage: number;
  network: number;
  database: number;
  other: number;
}

export interface CostEstimate {
  provider: CloudProvider;
  monthlyEstimate: number;
  breakdown: CostBreakdown;
  recommendations: string[];
}

export interface DeploymentMetrics {
  deploymentFrequency: number;
  leadTime: number;
  failureRate: number;
  mttr: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error" | "debug";
  source: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  description?: string;
}

export interface CloudProviderInfo {
  id: CloudProvider;
  name: string;
  description: string;
  services: string[];
}
