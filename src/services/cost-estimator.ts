import type { CloudProvider, CostEstimate } from "@/types";

interface EstimateInput {
  provider: CloudProvider;
  instances?: number;
  storageGb?: number;
  bandwidthGb?: number;
  hasDatabase?: boolean;
}

const BASE_COSTS: Record<
  CloudProvider,
  { compute: number; storage: number; network: number; database: number }
> = {
  AWS: { compute: 45, storage: 0.023, network: 0.09, database: 85 },
  AZURE: { compute: 42, storage: 0.018, network: 0.087, database: 80 },
  GCP: { compute: 40, storage: 0.02, network: 0.085, database: 78 },
  DIGITALOCEAN: { compute: 24, storage: 0.01, network: 0.01, database: 55 },
};

export class CostEstimatorService {
  estimate(input: EstimateInput): CostEstimate {
    const instances = input.instances ?? 3;
    const storageGb = input.storageGb ?? 100;
    const bandwidthGb = input.bandwidthGb ?? 500;
    const base = BASE_COSTS[input.provider];

    const breakdown = {
      compute: Math.round(base.compute * instances * 100) / 100,
      storage: Math.round(base.storage * storageGb * 100) / 100,
      network: Math.round(base.network * bandwidthGb * 100) / 100,
      database: input.hasDatabase !== false ? base.database : 0,
      other: 15,
    };

    const monthlyEstimate =
      Math.round(
        (breakdown.compute +
          breakdown.storage +
          breakdown.network +
          breakdown.database +
          breakdown.other) *
          100
      ) / 100;

    return {
      provider: input.provider,
      monthlyEstimate,
      breakdown,
      recommendations: this.getRecommendations(input.provider, breakdown),
    };
  }

  compareAll(): CostEstimate[] {
    return (["AWS", "AZURE", "GCP", "DIGITALOCEAN"] as CloudProvider[]).map(
      (provider) => this.estimate({ provider })
    );
  }

  private getRecommendations(
    provider: CloudProvider,
    breakdown: CostEstimate["breakdown"]
  ): string[] {
    const recs: string[] = [];

    if (breakdown.compute > 100) {
      recs.push("Consider reserved instances or savings plans for 30-60% compute savings");
    }
    if (provider === "AWS" && breakdown.compute > 80) {
      recs.push("Evaluate AWS Graviton instances for 20% better price-performance");
    }
    if (breakdown.storage > 5) {
      recs.push("Move infrequently accessed data to object storage tier");
    }
    if (breakdown.network > 30) {
      recs.push("Use a CDN to reduce origin bandwidth costs by up to 60%");
    }
    if (provider !== "DIGITALOCEAN" && breakdown.compute < 60) {
      recs.push("DigitalOcean may offer simpler pricing for your workload size");
    }
    recs.push("Enable auto-scaling to avoid over-provisioning during low traffic");

    return recs;
  }
}

export const costEstimator = new CostEstimatorService();
