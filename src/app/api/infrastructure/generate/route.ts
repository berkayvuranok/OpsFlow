import { NextResponse } from "next/server";
import { infrastructureGenerator } from "@/services/infrastructure-generator";
import type { AssetType } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.generateAll) {
      const assets = infrastructureGenerator.generateAll(
        {
          framework: body.framework,
          packageManager: null,
          runtime: body.runtime,
          hasDocker: false,
          language: null,
          dependencies: [],
          scripts: {},
          dockerSupport: {
            hasDockerfile: false,
            hasDockerCompose: false,
            hasDockerIgnore: false,
          },
          recommendations: [],
        },
        body.appName
      );
      return NextResponse.json({ assets });
    }

    const asset = infrastructureGenerator.generate({
      type: body.type as AssetType,
      framework: body.framework,
      appName: body.appName,
      port: body.port,
      provider: body.provider,
    });

    return NextResponse.json({ asset });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate infrastructure" },
      { status: 500 }
    );
  }
}
