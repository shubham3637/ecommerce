import crypto from "crypto";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import PageView from "@/models/PageView";
import WebsiteSettings from "@/models/WebsiteSettings";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`pv:${ip}`, 60, 60 * 1000);
    if (!rate.allowed) {
      return ok({ tracked: false });
    }

    const body = (await request.json().catch(() => ({}))) as { path?: string };
    const rawPath = typeof body.path === "string" ? body.path : "/";
    const cleanPath = rawPath.startsWith("/") ? rawPath.split("?")[0].slice(0, 180) : "/";

    if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) {
      return ok({ tracked: false });
    }

    await connectDB();
    const settings = await WebsiteSettings.findOne({ key: "default" })
      .select("analyticsEnabled")
      .lean();
    if (settings && settings.analyticsEnabled === false) {
      return ok({ tracked: false });
    }

    const userAgent = request.headers.get("user-agent") || "unknown";
    const day = new Date().toISOString().slice(0, 10);
    const visitorHash = crypto
      .createHash("sha256")
      .update(`${ip}|${userAgent}|${day}`)
      .digest("hex")
      .slice(0, 24);

    await PageView.create({ path: cleanPath, visitorHash, day });
    return ok({ tracked: true });
  } catch {
    return ok({ tracked: false });
  }
}
