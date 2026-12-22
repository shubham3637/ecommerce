import { NextResponse } from "next/server";
import { connectDB, isMongoConnected } from "@/lib/mongodb";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json(
      {
        success: true,
        status: "ok",
        database: isMongoConnected() ? "connected" : "disconnected",
        timestamp: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        status: "degraded",
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database unreachable",
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
