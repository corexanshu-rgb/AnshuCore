import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";
import {
  isSafeImageAssetUrl,
  isValidHttpUrl,
  safeRevalidatePaths,
  sanitizeStringArray,
  sanitizeText,
  toSlug,
} from "../../../lib/validation";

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
    const { data, error } = await admin
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true, projects: data || [] });
  }

  if (req.method === "POST" || req.method === "PUT") {
    const body = req.body || {};
    const id = sanitizeText(body.id, 80);
    const title = sanitizeText(body.title, 160);
    const slug = toSlug(sanitizeText(body.slug, 120) || title, `project-${Date.now()}`);
    const category = sanitizeText(body.category, 80) || "Web Platform";
    const year = sanitizeText(body.year, 16) || String(new Date().getFullYear());
    const summary = sanitizeText(body.summary, 1000);
    const highlights = sanitizeStringArray(body.highlights, 12, 200);
    const techStack = sanitizeStringArray(body.tech_stack ?? body.tech, 20, 60);
    const thumbnailUrl = sanitizeText(body.thumbnail_url ?? body.thumbnail, 600);
    const galleryUrls = sanitizeStringArray(body.gallery_urls, 12, 600).filter(
      isSafeImageAssetUrl
    );
    const liveUrl = sanitizeText(body.live_url ?? body.link, 500);
    const featured = Boolean(body.featured);
    const published = body.published !== false;
    const sortOrder = Number.isFinite(Number(body.sort_order))
      ? Math.round(Number(body.sort_order))
      : 0;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: "Website project title is required.",
      });
    }

    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      return res.status(400).json({
        success: false,
        error: "Live URL must start with http:// or https://.",
      });
    }

    if (thumbnailUrl && !isSafeImageAssetUrl(thumbnailUrl)) {
      return res.status(400).json({
        success: false,
        error: "Thumbnail must be an uploaded Storage URL or valid asset path.",
      });
    }

    const payload = {
      title,
      slug,
      category,
      year,
      summary,
      highlights,
      tech_stack: techStack,
      thumbnail_url: thumbnailUrl,
      gallery_urls: galleryUrls,
      live_url: liveUrl,
      featured,
      published,
      sort_order: sortOrder,
      updated_at: new Date().toISOString(),
    };

    if (req.method === "PUT" || id) {
      if (!id) {
        return res.status(400).json({
          success: false,
          error: "Project ID is required for update.",
        });
      }

      const { data, error } = await admin
        .from("projects")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

      await safeRevalidatePaths(res, ["/", "/projects"]);
      return res.status(200).json({ success: true, project: data });
    }

    const { data, error } = await admin
      .from("projects")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    await safeRevalidatePaths(res, ["/", "/projects"]);
    return res.status(201).json({ success: true, project: data });
  }

  if (req.method === "DELETE") {
    const id = sanitizeText(
      Array.isArray(req.query.id) ? req.query.id[0] : req.query.id || req.body?.id,
      80
    );
    if (!id) {
      return res.status(400).json({ success: false, error: "Project ID is required." });
    }

    const { error } = await admin.from("projects").delete().eq("id", id);
    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    await safeRevalidatePaths(res, ["/", "/projects"]);
    return res.status(200).json({ success: true, deletedId: id });
  }

  res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
  return res.status(405).json({ success: false, error: "Method Not Allowed" });
}
