import type { AssetType, GeneratedAsset } from "@/types";

interface CicdInput {
  type: AssetType;
  framework?: string | null;
  appName?: string;
  provider?: string;
  branch?: string;
}

export class CicdBuilderService {
  generate(input: CicdInput): GeneratedAsset {
    const generators: Record<string, () => GeneratedAsset> = {
      GITHUB_ACTIONS: () => this.generateGitHubActions(input),
      GITLAB_CI: () => this.generateGitLabCi(input),
      AZURE_PIPELINES: () => this.generateAzurePipelines(input),
      JENKINS: () => this.generateJenkins(input),
    };

    const generator = generators[input.type];
    if (!generator) {
      throw new Error(`Unsupported CI/CD type: ${input.type}`);
    }
    return generator();
  }

  private generateGitHubActions(input: CicdInput): GeneratedAsset {
    const appName = input.appName ?? "app";
    const branch = input.branch ?? "main";

    const content = `name: CI/CD Pipeline

on:
  push:
    branches: [${branch}]
  pull_request:
    branches: [${branch}]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check --if-present

      - name: Test
        run: npm test --if-present

      - name: Security audit
        run: npm audit --audit-level=high

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/${branch}'
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4

      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: \${{ env.REGISTRY }}
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }}
            \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/${branch}'
    environment: production
    steps:
      - name: Deploy to Kubernetes
        run: |
          echo "Deploying ${appName} to production..."
          # kubectl set image deployment/${appName} ${appName}=\${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }}`;

    return { type: "GITHUB_ACTIONS", name: "ci-cd.yml", content };
  }

  private generateGitLabCi(input: CicdInput): GeneratedAsset {
    const content = `stages:
  - test
  - build
  - deploy

variables:
  DOCKER_DRIVER: overlay2
  DOCKER_TLS_CERTDIR: "/certs"

.test_template: &test_template
  image: node:20-alpine
  before_script:
    - npm ci
  cache:
    key: \${CI_COMMIT_REF_SLUG}
    paths:
      - node_modules/

lint:
  <<: *test_template
  stage: test
  script:
    - npm run lint
    - npm run type-check --if-present

test:
  <<: *test_template
  stage: test
  script:
    - npm test --if-present
  coverage: '/All files[^|]*\\|[^|]*\\s+([\\d\\.]+)/'

security:
  <<: *test_template
  stage: test
  script:
    - npm audit --audit-level=high

build:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  script:
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  only:
    - main

deploy:
  stage: deploy
  image: bitnami/kubectl:latest
  script:
    - kubectl set image deployment/app app=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  environment:
    name: production
  only:
    - main`;

    return { type: "GITLAB_CI", name: ".gitlab-ci.yml", content };
  }

  private generateAzurePipelines(input: CicdInput): GeneratedAsset {
    const content = `trigger:
  branches:
    include:
      - main

pool:
  vmImage: "ubuntu-latest"

variables:
  dockerRegistryServiceConnection: "acr-connection"
  imageRepository: "${input.appName ?? "app"}"
  containerRegistry: "myregistry.azurecr.io"
  dockerfilePath: "$(Build.SourcesDirectory)/Dockerfile"
  tag: "$(Build.BuildId)"

stages:
  - stage: Test
    jobs:
      - job: TestJob
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: "20.x"
          - script: npm ci
            displayName: "Install dependencies"
          - script: npm run lint
            displayName: "Lint"
          - script: npm test --if-present
            displayName: "Run tests"

  - stage: Build
    dependsOn: Test
    jobs:
      - job: BuildJob
        steps:
          - task: Docker@2
            displayName: "Build and push"
            inputs:
              command: buildAndPush
              repository: $(imageRepository)
              dockerfile: $(dockerfilePath)
              containerRegistry: $(dockerRegistryServiceConnection)
              tags: |
                $(tag)
                latest

  - stage: Deploy
    dependsOn: Build
    jobs:
      - deployment: DeployJob
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: KubernetesManifest@1
                  inputs:
                    action: deploy
                    kubernetesServiceConnection: "aks-connection"
                    manifests: k8s/deployment.yaml
                    containers: "$(containerRegistry)/$(imageRepository):$(tag)"`;

    return { type: "AZURE_PIPELINES", name: "azure-pipelines.yml", content };
  }

  private generateJenkins(input: CicdInput): GeneratedAsset {
    const content = `pipeline {
    agent any

    environment {
        DOCKER_REGISTRY = 'registry.example.com'
        APP_NAME = '${input.appName ?? "app"}'
        DOCKER_CREDENTIALS = credentials('docker-registry-credentials')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Lint & Test') {
            parallel {
                stage('Lint') {
                    steps {
                        sh 'npm run lint'
                    }
                }
                stage('Test') {
                    steps {
                        sh 'npm test --if-present'
                    }
                }
                stage('Security Audit') {
                    steps {
                        sh 'npm audit --audit-level=high || true'
                    }
                }
            }
        }

        stage('Build Docker Image') {
            when {
                branch 'main'
            }
            steps {
                script {
                    docker.build("\${DOCKER_REGISTRY}/\${APP_NAME}:\${env.BUILD_NUMBER}")
                }
            }
        }

        stage('Push & Deploy') {
            when {
                branch 'main'
            }
            steps {
                script {
                    docker.withRegistry("https://\${DOCKER_REGISTRY}", 'docker-registry-credentials') {
                        docker.image("\${DOCKER_REGISTRY}/\${APP_NAME}:\${env.BUILD_NUMBER}").push()
                        docker.image("\${DOCKER_REGISTRY}/\${APP_NAME}:\${env.BUILD_NUMBER}").push('latest')
                    }
                }
                sh 'kubectl set image deployment/\${APP_NAME} \${APP_NAME}=\${DOCKER_REGISTRY}/\${APP_NAME}:\${env.BUILD_NUMBER}'
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        failure {
            echo 'Pipeline failed!'
        }
    }
}`;

    return { type: "JENKINS", name: "Jenkinsfile", content };
  }
}

export const cicdBuilder = new CicdBuilderService();
