import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";
import {
  isSafeImageAssetUrl,
  isValidHttpUrl,
  safeRevalidatePaths,
  sanitizeRichMultiline,
  sanitizeStringArray,
  sanitizeText,
  toSlug,
} from "../../../lib/validation";
import type { AdminApkItem, ApkChangelogEntry } from "../../../lib/types";

function sanitizeChangelog(input: unknown): ApkChangelogEntry[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const version = sanitizeText(obj.version, 40);
      const date = sanitizeText(obj.date, 40);
      const notes = sanitizeRichMultiline(obj.notes, 600);
      if (!version && !notes) return null;
      return { version, date, notes };
    })
    .filter((entry): entry is ApkChangelogEntry => entry !== null)
    .slice(0, 20);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await requireAdmin(req, res);
  if (!session) return;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(503).json({
      success: false,
      error: "Supabase database is not configured.",
    });
  }

  if (req.method === "GET") {
    const [apksRes, sourcesRes] = await Promise.all([
      admin
        .from("apks")
        .select("*")
        .order("is_featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      admin.from("apk_sources").select("*"),
    ]);

    if (apksRes.error || sourcesRes.error) {
      return res.status(500).json({
        success: false,
        error:
          apksRes.error?.message ||
          sourcesRes.error?.message ||
          "Failed loading APK records.",
      });
    }

    const sourceMap = new Map<
      string,
      { download_source_url: string; github_repo_private: string }
    >();
    for (const s of sourcesRes.data || []) {
      sourceMap.set(s.apk_id, {
        download_source_url: s.download_source_url || "",
        github_repo_private: s.github_repo_private || "",
      });
    }

    const combined: AdminApkItem[] = (apksRes.data || []).map((apk) => {
      const src = sourceMap.get(apk.id);
      return {
        ...apk,
        screenshots: Array.isArray(apk.screenshots) ? apk.screenshots : [],
        features: Array.isArray(apk.features) ? apk.features : [],
        changelog: Array.isArray(apk.changelog) ? apk.changelog : [],
        download_source_url: src?.download_source_url || "",
        github_repo_private: src?.github_repo_private || "",
      };
    });

    return res.status(200).json({ success: true, apks: combined });
  }

  if (req.method === "POST" || req.method === "PUT") {
    const body = req.body || {};
    const id = sanitizeText(body.id, 80);
    const name = sanitizeText(body.name, 140);
    const slug = toSlug(sanitizeText(body.slug, 100) || name, "");
    const tagline = sanitizeText(body.tagline, 280);
    const description = sanitizeRichMultiline(body.description, 4000);
    const category = sanitizeText(body.category, 80) || "Utilities";
    const version = sanitizeText(body.version, 40) || "1.0.0";
    const sizeFormatted = sanitizeText(body.size_formatted, 40) || "15 MB";
    const downloadCount = Math.max(0, Math.round(Number(body.download_count) || 0));
    const iconUrl = sanitizeText(body.icon_url, 600);
    const screenshots = sanitizeStringArray(body.screenshots, 12, 600).filter(
      isSafeImageAssetUrl
    );
    const features = sanitizeStringArray(body.features, 20, 80);
    const changelog = sanitizeChangelog(body.changelog);
    const minAndroid = sanitizeText(body.min_android, 60) || "7.0 and up";
    const ageRating = sanitizeText(body.age_rating, 40) || "Rated for 3+";
    const developer = sanitizeText(body.developer, 80) || "AnshuCore";
    const isFeatured = Boolean(body.is_featured);
    const published = body.published !== false;
    const sortOrder = Number.isFinite(Number(body.sort_order))
      ? Math.round(Number(body.sort_order))
      : 0;

    const downloadSourceUrl = sanitizeText(body.download_source_url, 600);
    const githubRepoPrivate = sanitizeText(body.github_repo_private, 200)
      .replace(/^https?:\/\/github\.com\//i, "")
      .replace(/^\/+|\/+$/g, "");

    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        error: "Application name and URL slug are required.",
      });
    }

    if (iconUrl && !isSafeImageAssetUrl(iconUrl)) {
      return res.status(400).json({
        success: false,
        error: "App icon must be an uploaded Storage URL or valid asset path.",
      });
    }

    if (
      downloadSourceUrl &&
      downloadSourceUrl !== "AUTO_GITHUB" &&
      !isValidHttpUrl(downloadSourceUrl)
    ) {
      return res.status(400).json({
        success: false,
        error: "Download source must be AUTO_GITHUB or a valid http(s) URL.",
      });
    }

    if (downloadSourceUrl === "AUTO_GITHUB" && !githubRepoPrivate) {
      return res.status(400).json({
        success: false,
        error: "Private release repo (owner/repo) is required when using AUTO_GITHUB.",
      });
    }

    const apkPayload = {
      name,
      slug,
      tagline,
      description,
      category,
      version,
      size_formatted: sizeFormatted,
      download_count: downloadCount,
      icon_url: iconUrl,
      screenshots,
      features,
      changelog,
      min_android: minAndroid,
      age_rating: ageRating,
      developer,
      is_featured: isFeatured,
      published,
      sort_order: sortOrder,
      updated_at: new Date().toISOString(),
    };

    let savedApk: { id: string; slug: string } & Record<string, unknown>;
    let previousSlug = "";

    if (req.method === "PUT" || id) {
      if (!id) {
        return res.status(400).json({
          success: false,
          error: "Application ID is required for update.",
        });
      }

      const { data: existing } = await admin
        .from("apks")
        .select("slug")
        .eq("id", id)
        .maybeSingle();
      previousSlug = existing?.slug || "";

      if (isFeatured) {
        const { error: clearFeatErr } = await admin
          .from("apks")
          .update({ is_featured: false })
          .neq("id", id);
        if (clearFeatErr) {
          return res.status(500).json({
            success: false,
            error: clearFeatErr.message || "Failed updating featured APK state.",
          });
        }
      }

      const { data, error } = await admin
        .from("apks")
        .update(apkPayload)
        .eq("id", id)
        .select("*")
        .single();

      if (error || !data) {
        return res.status(400).json({
          success: false,
          error: error?.message || "Failed to update application.",
        });
      }
      savedApk = data;
    } else {
      if (isFeatured) {
        const { error: clearFeatErr } = await admin
          .from("apks")
          .update({ is_featured: false })
          .neq("slug", slug);
        if (clearFeatErr) {
          return res.status(500).json({
            success: false,
            error: clearFeatErr.message || "Failed updating featured APK state.",
          });
        }
      }

      const { data, error } = await admin
        .from("apks")
        .insert(apkPayload)
        .select("*")
        .single();

      if (error || !data) {
        return res.status(400).json({
          success: false,
          error: error?.message || "Failed to create application.",
        });
      }
      savedApk = data;
    }

    const { error: srcErr } = await admin.from("apk_sources").upsert(
      {
        apk_id: savedApk.id,
        download_source_url: downloadSourceUrl,
        github_repo_private: githubRepoPrivate,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "apk_id" }
    );

    if (srcErr) {
      return res.status(500).json({
        success: false,
        error: srcErr.message || "Saved APK metadata, but failed saving private download source.",
      });
    }

    await safeRevalidatePaths(res, [
      "/",
      "/apps",
      `/apps/${savedApk.slug}`,
      ...(previousSlug && previousSlug !== savedApk.slug
        ? [`/apps/${previousSlug}`]
        : []),
    ]);

    return res.status(req.method === "POST" && !id ? 201 : 200).json({
      success: true,
      apk: {
        ...savedApk,
        download_source_url: downloadSourceUrl,
        github_repo_private: githubRepoPrivate,
      },
    });
  }

  if (req.method === "DELETE") {
    const id = sanitizeText(
      Array.isArray(req.query.id) ? req.query.id[0] : req.query.id || req.body?.id,
      80
    );
    if (!id) {
      return res.status(400).json({ success: false, error: "Application ID is required." });
    }

    const { data: existing } = await admin
      .from("apks")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    const { error } = await admin.from("apks").delete().eq("id", id);
    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    await safeRevalidatePaths(res, [
      "/",
      "/apps",
      ...(existing?.slug ? [`/apps/${existing.slug}`] : []),
    ]);
    return res.status(200).json({ success: true, deletedId: id });
  }

  res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
  return res.status(405).json({ success: false, error: "Method Not Allowed" });
}
