import type { GeneratedAsset } from "@/types";

interface ArchitectureInput {
  appName?: string;
  provider?: string;
  hasDatabase?: boolean;
  hasCache?: boolean;
  hasCDN?: boolean;
}

export class ArchitectureGeneratorService {
  generate(input: ArchitectureInput = {}): GeneratedAsset {
    const appName = input.appName ?? "app";
    const provider = input.provider ?? "AWS";

    const content = this.generateMermaidDiagram(input);

    return {
      type: "ARCHITECTURE",
      name: `${appName}-architecture.md`,
      content,
      metadata: { appName, provider, format: "mermaid" },
    };
  }

  private generateMermaidDiagram(input: ArchitectureInput): string {
    const appName = input.appName ?? "app";
    const hasDb = input.hasDatabase !== false;
    const hasCache = input.hasCache !== false;
    const hasCDN = input.hasCDN !== false;

    let diagram = `# ${appName} — Infrastructure Architecture

\`\`\`mermaid
graph TB
    subgraph "Users"
        U[Users / Clients]
    end

    subgraph "Edge Layer"
        ${hasCDN ? "CDN[CloudFront / CDN]" : ""}
        LB[Load Balancer<br/>ALB / NGINX Ingress]
    end

    subgraph "Application Layer"
        subgraph "Kubernetes Cluster"
            APP1["${appName} Pod 1"]
            APP2["${appName} Pod 2"]
            APP3["${appName} Pod 3"]
        end
        HPA[Horizontal Pod Autoscaler]
    end

    subgraph "Data Layer"
        ${hasDb ? "DB[(PostgreSQL<br/>RDS / Cloud SQL)]" : ""}
        ${hasCache ? "REDIS[(Redis Cache)]" : ""}
    end

    subgraph "Observability"
        PROM[Prometheus]
        GRAF[Grafana]
        LOKI[Loki]
        TEMPO[Tempo]
    end

    subgraph "CI/CD"
        GH[GitHub Actions]
        REG[Container Registry]
    end

    U --> ${hasCDN ? "CDN --> LB" : "LB"}
    LB --> APP1 & APP2 & APP3
    HPA -.-> APP1 & APP2 & APP3
    ${hasDb ? `APP1 & APP2 & APP3 --> DB` : ""}
    ${hasCache ? `APP1 & APP2 & APP3 --> REDIS` : ""}
    APP1 & APP2 & APP3 -.-> PROM
    PROM --> GRAF
    LOKI --> GRAF
    TEMPO --> GRAF
    GH --> REG --> APP1
\`\`\`

## Components

| Layer | Component | Purpose |
|-------|-----------|---------|
| Edge | Load Balancer | Traffic distribution & SSL termination |
${hasCDN ? "| Edge | CDN | Static asset delivery & DDoS protection |\n" : ""}| App | ${appName} (3 replicas) | Application workloads |
| App | HPA | Auto-scaling based on CPU/memory |
${hasDb ? "| Data | PostgreSQL | Primary data store |\n" : ""}${hasCache ? "| Data | Redis | Session cache & rate limiting |\n" : ""}| Observability | Prometheus + Grafana | Metrics & dashboards |
| Observability | Loki + Tempo | Logs & distributed tracing |
| CI/CD | GitHub Actions | Automated build, test, deploy |

## Deployment Flow

1. Developer pushes to \`main\` branch
2. GitHub Actions runs tests, builds Docker image
3. Image pushed to container registry
4. Kubernetes rolling update deploys new pods
5. Health checks verify deployment success
6. Prometheus alerts on anomalies`;

    return diagram;
  }
}

export const architectureGenerator = new ArchitectureGeneratorService();
