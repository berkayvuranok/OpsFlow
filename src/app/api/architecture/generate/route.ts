import { NextResponse } from "next/server";
import { architectureGenerator } from "@/services/architecture-generator";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const asset = architectureGenerator.generate(body);
    return NextResponse.json({ asset });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate architecture diagram" },
      { status: 500 }
    );
  }
}
