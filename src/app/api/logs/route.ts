import { NextResponse } from "next/server";
import type { LogEntry } from "@/types";

const LOG_MESSAGES = [
  "Server started on port 3000",
  "Connected to PostgreSQL database",
  "Health check passed",
  "Processing request GET /api/users",
  "Cache hit for key user:123",
  "Request completed in 45ms",
  "Pod web-app-7d4f8b9c6-xk2lp ready",
  "Scaling deployment to 3 replicas",
  "Image pull completed successfully",
  "Liveness probe succeeded",
];

const SOURCES = {
  container: ["web-app", "api-service", "worker"],
  pod: ["web-app-7d4f8b9c6-xk2lp", "web-app-7d4f8b9c6-mn8qr", "api-5f6g7h8j9-kp3ws"],
  application: ["next.js", "express", "postgres"],
};

function generateLogs(source: string, count = 20): LogEntry[] {
  const sources =
    SOURCES[source as keyof typeof SOURCES] ?? SOURCES.container;
  const levels: LogEntry["level"][] = ["info", "info", "info", "warn", "debug", "error"];

  return Array.from({ length: count }, (_, i) => ({
    id: `${Date.now()}-${i}`,
    timestamp: new Date(Date.now() - i * 3000).toISOString(),
    level: levels[Math.floor(Math.random() * levels.length)],
    source: sources[Math.floor(Math.random() * sources.length)],
    message: LOG_MESSAGES[Math.floor(Math.random() * LOG_MESSAGES.length)],
  }));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source") ?? "container";
  const logs = generateLogs(source);
  return NextResponse.json({ logs });
}
