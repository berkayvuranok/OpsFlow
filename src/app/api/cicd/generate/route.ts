import { NextResponse } from "next/server";
import { cicdBuilder } from "@/services/cicd-builder";
import type { AssetType } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const asset = cicdBuilder.generate({
      type: body.type as AssetType,
      framework: body.framework,
      appName: body.appName,
      branch: body.branch,
    });
    return NextResponse.json({ asset });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate CI/CD pipeline" },
      { status: 500 }
    );
  }
}
