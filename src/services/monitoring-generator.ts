import type { AssetType, GeneratedAsset } from "@/types";

export class MonitoringGeneratorService {
  generate(type: AssetType, appName = "app"): GeneratedAsset {
    const generators: Partial<Record<AssetType, () => GeneratedAsset>> = {
      PROMETHEUS: () => this.generatePrometheus(appName),
      GRAFANA: () => this.generateGrafana(appName),
      LOKI: () => this.generateLoki(appName),
      TEMPO: () => this.generateTempo(appName),
    };

    const generator = generators[type];
    if (!generator) {
      throw new Error(`Unsupported monitoring type: ${type}`);
    }
    return generator();
  }

  generateAll(appName = "app"): GeneratedAsset[] {
    return (["PROMETHEUS", "GRAFANA", "LOKI", "TEMPO"] as AssetType[]).map(
      (type) => this.generate(type, appName)
    );
  }

  private generatePrometheus(appName: string): GeneratedAsset {
    const content = `global:
  scrape_interval: 15s
  evaluation_interval: 15s

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]

rule_files:
  - "alerts/*.yml"

scrape_configs:
  - job_name: "${appName}"
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_label_app]
        action: keep
        regex: ${appName}
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        target_label: __address__
        regex: (.+)
        replacement: \${1}

  - job_name: "node-exporter"
    static_configs:
      - targets: ["node-exporter:9100"]

  - job_name: "kube-state-metrics"
    static_configs:
      - targets: ["kube-state-metrics:8080"]`;

    return { type: "PROMETHEUS", name: "prometheus.yml", content };
  }

  private generateGrafana(appName: string): GeneratedAsset {
    const content = `{
  "dashboard": {
    "title": "${appName} — Production Dashboard",
    "uid": "${appName}-prod",
    "tags": ["${appName}", "production"],
    "timezone": "browser",
    "panels": [
      {
        "title": "Request Rate",
        "type": "timeseries",
        "gridPos": { "h": 8, "w": 12, "x": 0, "y": 0 },
        "targets": [{
          "expr": "rate(http_requests_total{app=\\"${appName}\\"}[5m])",
          "legendFormat": "{{method}} {{status}}"
        }]
      },
      {
        "title": "Response Time (p95)",
        "type": "timeseries",
        "gridPos": { "h": 8, "w": 12, "x": 12, "y": 0 },
        "targets": [{
          "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket{app=\\"${appName}\\"}[5m]))"
        }]
      },
      {
        "title": "Error Rate",
        "type": "stat",
        "gridPos": { "h": 4, "w": 6, "x": 0, "y": 8 },
        "targets": [{
          "expr": "rate(http_requests_total{app=\\"${appName}\\",status=~\\"5..\\"}[5m])"
        }]
      },
      {
        "title": "CPU Usage",
        "type": "gauge",
        "gridPos": { "h": 4, "w": 6, "x": 6, "y": 8 },
        "targets": [{
          "expr": "rate(container_cpu_usage_seconds_total{pod=~\\"${appName}.*\\"}[5m])"
        }]
      },
      {
        "title": "Memory Usage",
        "type": "gauge",
        "gridPos": { "h": 4, "w": 6, "x": 12, "y": 8 },
        "targets": [{
          "expr": "container_memory_working_set_bytes{pod=~\\"${appName}.*\\"}"
        }]
      },
      {
        "title": "Pod Restarts",
        "type": "stat",
        "gridPos": { "h": 4, "w": 6, "x": 18, "y": 8 },
        "targets": [{
          "expr": "kube_pod_container_status_restarts_total{pod=~\\"${appName}.*\\"}"
        }]
      }
    ]
  }
}`;

    return { type: "GRAFANA", name: "dashboard.json", content };
  }

  private generateLoki(appName: string): GeneratedAsset {
    const content = `auth_enabled: false

server:
  http_listen_port: 3100

common:
  path_prefix: /loki
  storage:
    filesystem:
      chunks_directory: /loki/chunks
      rules_directory: /loki/rules
  replication_factor: 1
  ring:
    kvstore:
      store: inmemory

schema_config:
  configs:
    - from: 2024-01-01
      store: tsdb
      object_store: filesystem
      schema: v13
      index:
        prefix: index_
        period: 24h

# Example LogQL queries for ${appName}:
# {app="${appName}"} |= "error"
# rate({app="${appName}"} | json | level="error" [5m])
# {app="${appName}"} | json | duration > 1s`;

    return { type: "LOKI", name: "loki-config.yml", content };
  }

  private generateTempo(appName: string): GeneratedAsset {
    const content = `server:
  http_listen_port: 3200

distributor:
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318

storage:
  trace:
    backend: local
    local:
      path: /tmp/tempo/traces
    wal:
      path: /tmp/tempo/wal

# Instrument ${appName} with OpenTelemetry:
# OTEL_EXPORTER_OTLP_ENDPOINT=http://tempo:4317
# OTEL_SERVICE_NAME=${appName}`;

    return { type: "TEMPO", name: "tempo-config.yml", content };
  }
}

export const monitoringGenerator = new MonitoringGeneratorService();
