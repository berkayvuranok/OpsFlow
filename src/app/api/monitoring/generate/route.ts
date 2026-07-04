import { NextResponse } from "next/server";
import { monitoringGenerator } from "@/services/monitoring-generator";
import type { AssetType } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.generateAll) {
      const assets = monitoringGenerator.generateAll(body.appName);
      return NextResponse.json({ assets });
    }

    const asset = monitoringGenerator.generate(
      body.type as AssetType,
      body.appName
    );
    return NextResponse.json({ asset });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate monitoring config" },
      { status: 500 }
    );
  }
}
