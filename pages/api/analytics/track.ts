import type { NextApiRequest, NextApiResponse } from "next";
import { getSupabaseAdmin } from "../../../lib/supabase";
import { getClientIp } from "../../../lib/adminAuth";
import { checkRateLimit, sanitizeText } from "../../../lib/validation";

const BOT_PATTERNS = [
  /bot/i,
  /crawler/i,
  /spider/i,
  /googlebot/i,
  /bingbot/i,
  /yandex/i,
  /duckduckbot/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /headless/i,
  /chrome-lighthouse/i,
  /pingdom/i,
  /uptimerobot/i,
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  try {
    const userAgent = req.headers["user-agent"] || "";
    if (BOT_PATTERNS.some((pattern) => pattern.test(userAgent))) {
      return res.status(200).json({ success: true, ignored: "crawler" });
    }

    const rawPath = sanitizeText(req.body?.path, 200);
    if (!rawPath) {
      return res.status(400).json({ success: false, error: "Valid path is required." });
    }

    const cleanPath = rawPath.split("?")[0].trim() || "/";
    if (
      cleanPath.startsWith("/hackertrac") ||
      cleanPath.startsWith("/api") ||
      cleanPath.startsWith("/_next") ||
      cleanPath.includes(".")
    ) {
      return res.status(200).json({ success: true, ignored: "excluded" });
    }

    const ip = getClientIp(req);
    const dedup = checkRateLimit(`track:${ip}:${cleanPath}`, 1, 5000);
    if (!dedup.allowed) {
      return res.status(200).json({ success: true, ignored: "cooldown" });
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      return res.status(200).json({ success: true, ignored: "unconfigured" });
    }

    const { error: rpcError } = await admin.rpc("increment_page_view", {
      target_path: cleanPath,
    });
    if (rpcError) {
      console.error("[api/analytics/track] rpc error:", rpcError.message);
      return res.status(500).json({ success: false, error: "Analytics tracking failed." });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("[api/analytics/track] error:", err);
    return res.status(500).json({ success: false, error: "Analytics error." });
  }
}
