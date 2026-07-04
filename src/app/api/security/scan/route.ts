import { NextResponse } from "next/server";
import { securityScanner } from "@/services/security-scanner";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = securityScanner.scan(body.repositoryName);
    const recommendations = securityScanner.getRecommendations(result);
    return NextResponse.json({ result, recommendations });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to run security scan" },
      { status: 500 }
    );
  }
}
