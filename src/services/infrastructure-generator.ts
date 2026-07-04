import type { AssetType, GeneratedAsset, RepositoryAnalysis } from "@/types";

interface GenerateInput {
  type: AssetType;
  framework?: string | null;
  runtime?: string | null;
  appName?: string;
  port?: number;
  provider?: string;
}

export class InfrastructureGeneratorService {
  generate(input: GenerateInput): GeneratedAsset {
    const appName = input.appName ?? "app";
    const port = input.port ?? 3000;
    const generators: Record<string, () => GeneratedAsset> = {
      DOCKERFILE: () => this.generateDockerfile(input.framework, port),
      DOCKER_COMPOSE: () => this.generateDockerCompose(appName, port),
      KUBERNETES: () => this.generateKubernetes(appName, port),
      HELM: () => this.generateHelm(appName, port),
      TERRAFORM: () => this.generateTerraform(appName, input.provider ?? "AWS"),
      NGINX: () => this.generateNginx(appName, port),
    };

    const generator = generators[input.type];
    if (!generator) {
      throw new Error(`Unsupported asset type: ${input.type}`);
    }
    return generator();
  }

  generateAll(analysis: RepositoryAnalysis, appName = "app"): GeneratedAsset[] {
    const types: AssetType[] = [
      "DOCKERFILE",
      "DOCKER_COMPOSE",
      "KUBERNETES",
      "HELM",
      "TERRAFORM",
      "NGINX",
    ];
    const port = analysis.framework === "Next.js" ? 3000 : 8080;

    return types.map((type) =>
      this.generate({
        type,
        framework: analysis.framework,
        runtime: analysis.runtime,
        appName,
        port,
      })
    );
  }

  private generateDockerfile(framework?: string | null, port = 3000): GeneratedAsset {
    const isNext = framework === "Next.js";

    const content = isNext
      ? `# Multi-stage Dockerfile for Next.js
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE ${port}
ENV PORT=${port}
ENV HOSTNAME="0.0.0.0"
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:${port}/api/health || exit 1
CMD ["node", "server.js"]`
      : `# Multi-stage Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 appuser
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
USER appuser
EXPOSE ${port}
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:${port}/health || exit 1
CMD ["node", "dist/index.js"]`;

    return { type: "DOCKERFILE", name: "Dockerfile", content };
  }

  private generateDockerCompose(appName: string, port: number): GeneratedAsset {
    const content = `version: "3.9"

services:
  ${appName}:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "${port}:${port}"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:${port}/health"]
      interval: 30s
      timeout: 5s
      retries: 3
    networks:
      - ${appName}-net

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - ${appName}-net

networks:
  ${appName}-net:
    driver: bridge

volumes:
  redis-data:`;

    return { type: "DOCKER_COMPOSE", name: "docker-compose.yml", content };
  }

  private generateKubernetes(appName: string, port: number): GeneratedAsset {
    const content = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${appName}
  labels:
    app: ${appName}
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ${appName}
  template:
    metadata:
      labels:
        app: ${appName}
    spec:
      containers:
        - name: ${appName}
          image: ${appName}:latest
          ports:
            - containerPort: ${port}
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
          livenessProbe:
            httpGet:
              path: /health
              port: ${port}
            initialDelaySeconds: 15
            periodSeconds: 20
          readinessProbe:
            httpGet:
              path: /health
              port: ${port}
            initialDelaySeconds: 5
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: ${appName}-service
spec:
  selector:
    app: ${appName}
  ports:
    - protocol: TCP
      port: 80
      targetPort: ${port}
  type: ClusterIP
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${appName}-ingress
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  ingressClassName: nginx
  rules:
    - host: ${appName}.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: ${appName}-service
                port:
                  number: 80`;

    return { type: "KUBERNETES", name: "deployment.yaml", content };
  }

  private generateHelm(appName: string, port: number): GeneratedAsset {
    const content = `# values.yaml
replicaCount: 3

image:
  repository: ${appName}
  tag: latest
  pullPolicy: IfNotPresent

service:
  type: ClusterIP
  port: 80
  targetPort: ${port}

ingress:
  enabled: true
  className: nginx
  hosts:
    - host: ${appName}.example.com
      paths:
        - path: /
          pathType: Prefix

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 500m
    memory: 512Mi

autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70

---
# templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "${appName}.fullname" . }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ include "${appName}.name" . }}
  template:
    metadata:
      labels:
        app: {{ include "${appName}.name" . }}
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: {{ .Values.service.targetPort }}`;

    return { type: "HELM", name: "Chart.yaml", content };
  }

  private generateTerraform(appName: string, provider: string): GeneratedAsset {
    const content = `terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  default = "us-east-1"
}

variable "app_name" {
  default = "${appName}"
}

# VPC
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"

  name = "\${var.app_name}-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["\${var.aws_region}a", "\${var.aws_region}b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = true
}

# EKS Cluster
module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 20.0"

  cluster_name    = "\${var.app_name}-cluster"
  cluster_version = "1.29"

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  eks_managed_node_groups = {
    default = {
      min_size     = 2
      max_size     = 5
      desired_size = 3
      instance_types = ["t3.medium"]
    }
  }
}

# ECR Repository
resource "aws_ecr_repository" "app" {
  name                 = var.app_name
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

output "cluster_endpoint" {
  value = module.eks.cluster_endpoint
}

output "ecr_repository_url" {
  value = aws_ecr_repository.app.repository_url
}`;

    return {
      type: "TERRAFORM",
      name: "main.tf",
      content,
      metadata: { provider },
    };
  }

  private generateNginx(appName: string, port: number): GeneratedAsset {
    const content = `upstream ${appName}_backend {
    least_conn;
    server ${appName}:${port} max_fails=3 fail_timeout=30s;
    keepalive 32;
}

server {
    listen 80;
    server_name ${appName}.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${appName}.example.com;

    ssl_certificate     /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_ciphers         HIGH:!aNULL:!MD5;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    location / {
        proxy_pass http://${appName}_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /health {
        proxy_pass http://${appName}_backend/health;
        access_log off;
    }
}`;

    return { type: "NGINX", name: "nginx.conf", content };
  }
}

export const infrastructureGenerator = new InfrastructureGeneratorService();
