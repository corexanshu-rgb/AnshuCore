import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";
import { DEFAULT_SETTINGS, getPublicSettingsOnly } from "../../../lib/publicData";
import { safeRevalidatePaths, sanitizeText } from "../../../lib/validation";
import type { SiteSettingsKey } from "../../../lib/types";

const ALLOWED_KEYS: SiteSettingsKey[] = [
  "layout_config",
  "navigation",
  "hero",
  "services",
  "mainpuri_seo",
  "quote_builder",
  "about",
  "apk_categories",
  "profile",
  "seo_legal",
];

const ALL_PUBLIC_ROUTES = [
  "/",
  "/projects",
  "/apps",
  "/website-developer-in-mainpuri",
  "/about",
  "/contact",
  "/support",
  "/privacy",
  "/terms",
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await requireAdmin(req, res);
  if (!session) return;

  if (req.method === "GET") {
    const settings = await getPublicSettingsOnly();
    return res.status(200).json({ success: true, settings });
  }

  if (req.method === "POST") {
    const admin = getSupabaseAdmin();
    if (!admin) {
      return res.status(503).json({
        success: false,
        error: "Supabase database is not configured.",
      });
    }

    const key = sanitizeText(req.body?.key, 50) as SiteSettingsKey;
    const value = req.body?.value;

    if (!ALLOWED_KEYS.includes(key)) {
      return res.status(400).json({
        success: false,
        error: `Invalid settings key. Allowed keys: ${ALLOWED_KEYS.join(", ")}.`,
      });
    }

    if (!value || typeof value !== "object") {
      return res.status(400).json({
        success: false,
        error: "Valid settings JSON object is required.",
      });
    }

    const { error } = await admin.from("site_settings").upsert(
      {
        key,
        value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    let extraPaths: string[] = [];
    if (
      key === "hero" ||
      key === "profile" ||
      key === "seo_legal" ||
      key === "navigation"
    ) {
      const { data: apkSlugs } = await admin
        .from("apks")
        .select("slug")
        .eq("published", true);
      extraPaths = (apkSlugs || []).map((a) => `/apps/${a.slug}`);
    }

    await safeRevalidatePaths(res, [...ALL_PUBLIC_ROUTES, ...extraPaths]);

    const updatedBundle = await getPublicSettingsOnly();
    return res.status(200).json({
      success: true,
      key,
      settings: updatedBundle || DEFAULT_SETTINGS,
    });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ success: false, error: "Method Not Allowed" });
}
