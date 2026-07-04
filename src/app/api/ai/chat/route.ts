import { NextResponse } from "next/server";
import { DEVOPS_SYSTEM_PROMPT, getOpenAI } from "@/lib/openai";

interface ChatRequest {
  message: string;
  history?: { role: string; content: string }[];
}

function getFallbackResponse(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("kubernetes") || lower.includes("k8s")) {
    return `## Deploying to Kubernetes

Here's a production-ready deployment approach:

\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    spec:
      containers:
        - name: my-app
          image: my-app:latest
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              cpu: 500m
              memory: 512Mi
\`\`\`

**Steps:**
1. Build and push your Docker image to a registry
2. Apply the deployment manifest with \`kubectl apply\`
3. Create a Service and Ingress for external access
4. Set up HPA for auto-scaling

Use the **Infrastructure Generator** to create complete manifests automatically.`;
  }

  if (lower.includes("dockerfile") || lower.includes("docker")) {
    return `## Dockerfile Optimization

Key optimizations for production:

\`\`\`dockerfile
# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system nodejs && adduser --system appuser
COPY --from=builder /app/dist ./dist
USER appuser
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/index.js"]
\`\`\`

**Tips:**
- Use multi-stage builds to reduce image size by 60-80%
- Run as non-root user
- Pin base image versions
- Add HEALTHCHECK instructions
- Use \`.dockerignore\` to exclude node_modules`;
  }

  if (lower.includes("cost") || lower.includes("aws")) {
    return `## AWS Cost Optimization

**Immediate savings:**

1. **Reserved Instances** — Save 30-60% on EC2/EKS compute
2. **Graviton instances** — 20% better price-performance
3. **S3 Intelligent Tiering** — Auto-move infrequent data
4. **CloudFront CDN** — Reduce origin bandwidth by 60%
5. **Auto-scaling** — Scale down during off-peak hours

**Estimated monthly savings:** $150-400 for a typical 3-node EKS cluster.

Check the **Cost Dashboard** for provider comparison and detailed breakdowns.`;
  }

  return `I'm OpsPilot AI, your DevOps assistant. I can help you with:

- **Deployment** — Kubernetes, Docker, cloud platforms
- **Infrastructure** — Generate configs for any stack
- **CI/CD** — Pipeline setup and optimization
- **Security** — Scanning, hardening, best practices
- **Monitoring** — Prometheus, Grafana, observability
- **Cost optimization** — Cloud spending analysis

Try asking: "Deploy my React app to Kubernetes" or "Optimize my Dockerfile"

> Configure \`OPENAI_API_KEY\` for full AI-powered responses.`;
}

export async function POST(request: Request) {
  const body: ChatRequest = await request.json();

  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        response: getFallbackResponse(body.message),
        mode: "fallback",
      });
    }

    const openai = getOpenAI();
    const messages = [
      { role: "system" as const, content: DEVOPS_SYSTEM_PROMPT },
      ...(body.history ?? []).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: body.message },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    });

    const response =
      completion.choices[0]?.message?.content ??
      "I couldn't generate a response. Please try again.";

    return NextResponse.json({ response, mode: "ai" });
  } catch {
    return NextResponse.json({
      response: getFallbackResponse(body.message),
      mode: "fallback",
    });
  }
}
