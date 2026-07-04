import type { RepositoryAnalysis } from "@/types";

interface AnalyzeInput {
  name: string;
  fullName: string;
  language?: string;
  files?: string[];
  packageJson?: Record<string, unknown>;
}

const FRAMEWORK_PATTERNS: Record<string, RegExp[]> = {
  "Next.js": [/next\.config/, /app\/layout\.tsx/, /pages\/_app/],
  React: [/react-scripts/, /vite\.config/, /src\/App\.tsx/],
  Vue: [/vue\.config/, /vite\.config\.ts.*vue/],
  Angular: [/angular\.json/, /@angular/],
  Express: [/express/, /app\.js/, /server\.ts/],
  Fastify: [/fastify/],
  Django: [/manage\.py/, /settings\.py/],
  Flask: [/flask/, /app\.py/],
  "Spring Boot": [/pom\.xml.*spring-boot/, /build\.gradle.*spring-boot/],
  Laravel: [/artisan/, /composer\.json.*laravel/],
  Rails: [/Gemfile.*rails/, /config\/application\.rb/],
};

const PACKAGE_MANAGERS: Record<string, string> = {
  "package-lock.json": "npm",
  "yarn.lock": "yarn",
  "pnpm-lock.yaml": "pnpm",
  "bun.lockb": "bun",
  "Cargo.lock": "cargo",
  "go.mod": "go mod",
  "requirements.txt": "pip",
  "Pipfile": "pipenv",
  "poetry.lock": "poetry",
  "Gemfile.lock": "bundler",
  "composer.lock": "composer",
};

export class RepositoryAnalyzerService {
  analyze(input: AnalyzeInput): RepositoryAnalysis {
    const files = input.files ?? [];
    const pkg = input.packageJson ?? {};

    const framework = this.detectFramework(files, pkg);
    const packageManager = this.detectPackageManager(files);
    const runtime = this.detectRuntime(input.language, framework, pkg);
    const dockerSupport = this.detectDockerSupport(files);
    const dependencies = this.extractDependencies(pkg);
    const scripts = this.extractScripts(pkg);

    return {
      framework,
      packageManager,
      runtime,
      hasDocker: dockerSupport.hasDockerfile || dockerSupport.hasDockerCompose,
      language: input.language ?? null,
      dependencies,
      scripts,
      dockerSupport,
      recommendations: this.generateRecommendations(
        framework,
        dockerSupport,
        dependencies.length
      ),
    };
  }

  private detectFramework(
    files: string[],
    pkg: Record<string, unknown>
  ): string | null {
    const deps = {
      ...(pkg.dependencies as Record<string, string> | undefined),
      ...(pkg.devDependencies as Record<string, string> | undefined),
    };

    if (deps?.next) return "Next.js";
    if (deps?.react && !deps?.next) return "React";
    if (deps?.vue) return "Vue";
    if (deps?.["@angular/core"]) return "Angular";
    if (deps?.express) return "Express";
    if (deps?.fastify) return "Fastify";

    for (const [framework, patterns] of Object.entries(FRAMEWORK_PATTERNS)) {
      if (patterns.some((p) => files.some((f) => p.test(f)))) {
        return framework;
      }
    }

    if (files.includes("manage.py")) return "Django";
    if (files.includes("pom.xml")) return "Spring Boot";
    if (files.includes("Gemfile")) return "Rails";

    return null;
  }

  private detectPackageManager(files: string[]): string | null {
    for (const [file, manager] of Object.entries(PACKAGE_MANAGERS)) {
      if (files.includes(file)) return manager;
    }
    return null;
  }

  private detectRuntime(
    language?: string,
    framework?: string | null,
    pkg?: Record<string, unknown>
  ): string | null {
    const engines = pkg?.engines as Record<string, string> | undefined;
    if (engines?.node) return `Node.js ${engines.node}`;
    if (engines?.python) return `Python ${engines.python}`;

    if (language === "TypeScript" || language === "JavaScript")
      return "Node.js 20 LTS";
    if (language === "Python") return "Python 3.12";
    if (language === "Go") return "Go 1.22";
    if (language === "Java") return "Java 21";
    if (language === "Ruby") return "Ruby 3.3";
    if (language === "Rust") return "Rust stable";

    if (framework === "Next.js" || framework === "React") return "Node.js 20 LTS";
    if (framework === "Django" || framework === "Flask") return "Python 3.12";

    return null;
  }

  private detectDockerSupport(files: string[]) {
    return {
      hasDockerfile: files.some(
        (f) => f.toLowerCase() === "dockerfile" || f.endsWith("/Dockerfile")
      ),
      hasDockerCompose: files.some(
        (f) =>
          f === "docker-compose.yml" ||
          f === "docker-compose.yaml" ||
          f === "compose.yml"
      ),
      hasDockerIgnore: files.includes(".dockerignore"),
    };
  }

  private extractDependencies(pkg: Record<string, unknown>): string[] {
    const deps = pkg.dependencies as Record<string, string> | undefined;
    if (!deps) return [];
    return Object.keys(deps).slice(0, 20);
  }

  private extractScripts(pkg: Record<string, unknown>): Record<string, string> {
    const scripts = pkg.scripts as Record<string, string> | undefined;
    return scripts ?? {};
  }

  private generateRecommendations(
    framework: string | null,
    docker: { hasDockerfile: boolean; hasDockerCompose: boolean },
    depCount: number
  ): string[] {
    const recs: string[] = [];

    if (!docker.hasDockerfile) {
      recs.push("Generate a multi-stage Dockerfile for optimized production builds");
    }
    if (!docker.hasDockerCompose) {
      recs.push("Add docker-compose.yml for local development with dependencies");
    }
    if (framework === "Next.js") {
      recs.push("Enable standalone output mode for smaller Docker images");
    }
    if (depCount > 50) {
      recs.push("Run dependency audit to identify vulnerable packages");
    }
    recs.push("Set up CI/CD pipeline with automated testing and deployment");
    recs.push("Configure health checks and readiness probes for Kubernetes");

    return recs;
  }
}

export const repositoryAnalyzer = new RepositoryAnalyzerService();
