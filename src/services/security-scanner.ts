import type { SecurityScanResult } from "@/types";

export class SecurityScannerService {
  scan(repositoryName?: string): SecurityScanResult {
    const seed = repositoryName?.length ?? 5;
    const critical = Math.max(0, (seed % 3) - 1);
    const high = seed % 4;
    const medium = (seed * 2) % 6;
    const low = (seed * 3) % 8;

    const score = Math.max(
      0,
      100 - critical * 25 - high * 10 - medium * 5 - low * 2
    );

    return {
      score,
      trivy: { critical, high, medium, low },
      secrets: {
        found: seed % 2,
        items:
          seed % 2 === 1
            ? ["Potential API key in .env.example", "AWS access key pattern in config/"]
            : [],
      },
      dependencies: {
        vulnerable: medium + high,
        outdated: low + 3,
      },
      docker: {
        issues: critical + high > 0 ? 2 : 0,
        details:
          critical + high > 0
            ? ["Base image has known CVEs", "Running as root user"]
            : ["No critical Docker issues found"],
      },
    };
  }

  getRecommendations(result: SecurityScanResult): string[] {
    const recs: string[] = [];

    if (result.trivy.critical > 0) {
      recs.push("Patch critical CVEs immediately — update base images and dependencies");
    }
    if (result.secrets.found > 0) {
      recs.push("Rotate exposed secrets and add git-secrets or truffleHog to CI");
    }
    if (result.dependencies.vulnerable > 0) {
      recs.push(`Update ${result.dependencies.vulnerable} vulnerable dependencies`);
    }
    if (result.docker.issues > 0) {
      recs.push("Use non-root user in Dockerfile and pin base image versions");
    }
    if (result.score < 70) {
      recs.push("Enable automated security scanning in your CI/CD pipeline");
    }
    if (recs.length === 0) {
      recs.push("Security posture is strong — maintain regular scanning cadence");
    }

    return recs;
  }
}

export const securityScanner = new SecurityScannerService();
