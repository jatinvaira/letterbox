import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await checkDatabaseHealth(4500);
  const checkedAt = new Date().toISOString();

  if (health.ok) {
    return NextResponse.json(
      {
        status: "ready",
        latencyMs: health.latencyMs,
        checkedAt,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  }

  return NextResponse.json(
    {
      status: "waking",
      latencyMs: health.latencyMs,
      error: health.error || "Database is sleeping or waking up.",
      checkedAt,
    },
    {
      status: 503,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
