import { NextResponse } from "next/server";
import { costEstimator } from "@/services/cost-estimator";
import type { CloudProvider } from "@/types";

export async function GET() {
  const estimates = costEstimator.compareAll();
  return NextResponse.json({ estimates });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const estimate = costEstimator.estimate({
      provider: body.provider as CloudProvider,
      instances: body.instances,
      storageGb: body.storageGb,
      bandwidthGb: body.bandwidthGb,
      hasDatabase: body.hasDatabase,
    });
    return NextResponse.json({ estimate });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to estimate costs" },
      { status: 500 }
    );
  }
}
