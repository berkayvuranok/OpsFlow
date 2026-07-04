import { NextResponse } from "next/server";
import { repositoryAnalyzer } from "@/services/repository-analyzer";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const analysis = repositoryAnalyzer.analyze(body);
    return NextResponse.json({ analysis });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to analyze repository" },
      { status: 500 }
    );
  }
}
