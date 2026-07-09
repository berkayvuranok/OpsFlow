const GITHUB_AUTH_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const GITHUB_API = "https://api.github.com";

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  default_branch: string;
  language: string | null;
  stargazers_count: number;
  private: boolean;
}

export interface GitHubFile {
  name: string;
  path: string;
  type: string;
}

export class GitHubService {
  private clientId: string;
  private clientSecret: string;
  private appUrl: string;

  constructor() {
    this.clientId = process.env.GITHUB_CLIENT_ID ?? "";
    this.clientSecret = process.env.GITHUB_CLIENT_SECRET ?? "";
    this.appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  }

  isConfigured(): boolean {
    return Boolean(this.clientId && this.clientSecret);
  }

  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: `${this.appUrl}/api/github/callback`,
      scope: "repo read:user",
      state,
    });
    return `${GITHUB_AUTH_URL}?${params.toString()}`;
  }

  async exchangeCodeForToken(code: string): Promise<string> {
    const response = await fetch(GITHUB_TOKEN_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
      }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error_description ?? data.error);
    }
    return data.access_token as string;
  }

  async getUser(accessToken: string) {
    const response = await fetch(`${GITHUB_API}/user`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (!response.ok) throw new Error("Failed to fetch GitHub user");
    return response.json();
  }

  async listRepos(accessToken: string): Promise<GitHubRepo[]> {
    const repos: GitHubRepo[] = [];
    let page = 1;

    while (page <= 5) {
      const response = await fetch(
        `${GITHUB_API}/user/repos?per_page=100&page=${page}&sort=updated`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch repositories");
      const batch: GitHubRepo[] = await response.json();
      if (batch.length === 0) break;
      repos.push(...batch);
      page++;
    }

    return repos;
  }

  async getRepoContents(
    accessToken: string,
    owner: string,
    repo: string,
    path = ""
  ): Promise<GitHubFile[]> {
    const response = await fetch(
      `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
        },
      }
    );

    if (!response.ok) return [];
    const data = await response.json();
    if (!Array.isArray(data)) return [];

    const files: GitHubFile[] = [];
    for (const item of data) {
      files.push({ name: item.name, path: item.path, type: item.type });
      if (item.type === "dir" && files.length < 200) {
        const nested = await this.getRepoContents(
          accessToken,
          owner,
          repo,
          item.path
        );
        files.push(...nested);
      }
    }
    return files;
  }

  async getFileContent(
    accessToken: string,
    owner: string,
    repo: string,
    path: string
  ): Promise<string | null> {
    const response = await fetch(
      `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
        },
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    if (data.encoding === "base64" && data.content) {
      return Buffer.from(data.content, "base64").toString("utf-8");
    }
    return null;
  }

  async analyzeRepo(accessToken: string, fullName: string) {
    const [owner, repo] = fullName.split("/");
    const files = await this.getRepoContents(accessToken, owner, repo);
    const filePaths = files.map((f) => f.path);

    let packageJson: Record<string, unknown> = {};
    const pkgContent = await this.getFileContent(
      accessToken,
      owner,
      repo,
      "package.json"
    );
    if (pkgContent) {
      try {
        packageJson = JSON.parse(pkgContent);
      } catch {
        /* ignore invalid json */
      }
    }

    const repoMeta = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    }).then((r) => r.json());

    return {
      name: repo,
      fullName,
      language: repoMeta.language as string | undefined,
      files: filePaths,
      packageJson,
    };
  }
}

export const githubService = new GitHubService();
