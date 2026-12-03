import { NextResponse } from "next/server";
import { getEnvironmentChecks } from "@/utils/server/env-warnings";
import { getViewsStoreStatus, type ViewsStoreStatus } from "@/utils/server/views";

export const dynamic = "force-dynamic";

const HEALTH_PROBE_TTL_MS = 20_000;

const globalForHealth = globalThis as typeof globalThis & {
  __healthViewsCache?: { status: ViewsStoreStatus; expiresAt: number };
};

async function readCachedViewsStatus(): Promise<ViewsStoreStatus> {
  if (process.env.NODE_ENV !== "production") {
    return getViewsStoreStatus();
  }

  const now = Date.now();
  const cached = globalForHealth.__healthViewsCache;
  if (cached && cached.expiresAt > now) {
    return cached.status;
  }

  const status = await getViewsStoreStatus();
  globalForHealth.__healthViewsCache = {
    status,
    expiresAt: now + HEALTH_PROBE_TTL_MS,
  };
  return status;
}

// Answers 200 whenever the application can serve pages, which is what a
// deployment and an uptime monitor need to know. View counts are optional:
// `status` is "degraded" when their store is configured but unreachable, and
// pages are still served without the numbers.
export async function GET() {
  const views = await readCachedViewsStatus();

  return NextResponse.json(
    {
      status: views === "unavailable" ? "degraded" : "ok",
      views,
      timestamp: new Date().toISOString(),
      ...(process.env.NODE_ENV === "production"
        ? {}
        : { checks: getEnvironmentChecks() }),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
