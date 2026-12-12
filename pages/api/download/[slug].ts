import type { NextApiRequest, NextApiResponse } from "next";
import { getSupabaseAdmin } from "../../../lib/supabase";
import { isValidHttpsUrl, toSlug } from "../../../lib/validation";

async function resolvePrivateReleaseBinaryUrl(repo: string): Promise<string | null> {
  const cleanRepo = repo
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/^\/+|\/+$/g, "");
  if (!cleanRepo || !cleanRepo.includes("/")) return null;

  const token = (process.env.GITHUB_ACCESS_TOKEN || "").trim();
  const baseHeaders: Record<string, string> = {
    "User-Agent": "AnshuCore-Vault",
    Accept: "application/vnd.github.v3+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const releaseRes = await fetch(
    `https://api.github.com/repos/${cleanRepo}/releases/latest`,
    { headers: baseHeaders, signal: AbortSignal.timeout(10000) }
  );
  if (!releaseRes.ok) return null;

  const releaseJson = (await releaseRes.json()) as {
    assets?: Array<{ id?: number; name?: string }>;
  };

  const assets = Array.isArray(releaseJson.assets) ? releaseJson.assets : [];
  const apkAsset =
    assets.find(
      (a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk")
    ) || assets[0];

  if (!apkAsset?.id) return null;

  const assetRes = await fetch(
    `https://api.github.com/repos/${cleanRepo}/releases/assets/${apkAsset.id}`,
    {
      method: "GET",
      headers: {
        "User-Agent": "AnshuCore-Vault",
        Accept: "application/octet-stream",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    }
  );

  const location = assetRes.headers.get("location");
  if (location && isValidHttpsUrl(location)) {
    return location;
  }

  return null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : req.query.slug;
  const slug = toSlug(rawSlug || "", "");
  if (!slug) {
    return res.status(400).json({ success: false, error: "Invalid application slug." });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(503).json({
      success: false,
      error: "Download service is unavailable until Supabase is configured.",
    });
  }

  try {
    const { data: apk, error: apkError } = await admin
      .from("apks")
      .select("id, slug, published")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (apkError || !apk) {
      return res.status(404).json({
        success: false,
        error: "Application not found or unpublished.",
      });
    }

    const { data: source, error: sourceError } = await admin
      .from("apk_sources")
      .select("download_source_url, github_repo_private")
      .eq("apk_id", apk.id)
      .maybeSingle();

    if (sourceError || !source) {
      return res.status(404).json({
        success: false,
        error: "Download package source is not configured.",
      });
    }

    const sourceUrl = (source.download_source_url || "").trim();
    const privateRepo = (source.github_repo_private || "").trim();

    let resolvedUrl: string | null = null;
    if (sourceUrl === "AUTO_GITHUB" && privateRepo) {
      resolvedUrl = await resolvePrivateReleaseBinaryUrl(privateRepo);
    } else if (isValidHttpsUrl(sourceUrl)) {
      resolvedUrl = sourceUrl;
    }

    if (!resolvedUrl) {
      return res.status(404).json({
        success: false,
        error: "Unable to resolve a verified APK package right now.",
      });
    }

    const { error: rpcErr } = await admin.rpc("increment_apk_download", {
      target_slug: slug,
    });
    if (rpcErr) {
      console.error("[api/download] increment_apk_download error:", rpcErr.message);
    }

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    return res.redirect(302, resolvedUrl);
  } catch (err) {
    console.error("[api/download] error:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to resolve APK download.",
    });
  }
}
