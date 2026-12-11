import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";
import { safeRevalidatePaths, sanitizeText } from "../../../lib/validation";
import type { ReviewStatus } from "../../../lib/types";

const ALLOWED_STATUSES: ReviewStatus[] = ["Pending", "Approved", "Rejected"];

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
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true, reviews: data || [] });
  }

  if (req.method === "PATCH") {
    const body = req.body || {};
    const id = sanitizeText(body.id, 80);
    const status = sanitizeText(body.status, 30) as ReviewStatus;

    if (!id || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Valid review ID and status (Pending, Approved, Rejected) are required.",
      });
    }

    const { data, error } = await admin
      .from("reviews")
      .update({ status })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return res.status(400).json({
        success: false,
        error: error?.message || "Review not found.",
      });
    }

    await safeRevalidatePaths(res, [
      "/",
      "/apps",
      ...(data.apk_slug ? [`/apps/${data.apk_slug}`] : []),
    ]);
    return res.status(200).json({ success: true, review: data });
  }

  if (req.method === "DELETE") {
    const id = sanitizeText(
      Array.isArray(req.query.id) ? req.query.id[0] : req.query.id || req.body?.id,
      80
    );
    if (!id) {
      return res.status(400).json({ success: false, error: "Review ID is required." });
    }

    const { data: existing } = await admin
      .from("reviews")
      .select("apk_slug")
      .eq("id", id)
      .maybeSingle();

    const { error } = await admin.from("reviews").delete().eq("id", id);
    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    await safeRevalidatePaths(res, [
      "/",
      "/apps",
      ...(existing?.apk_slug ? [`/apps/${existing.apk_slug}`] : []),
    ]);
    return res.status(200).json({ success: true, deletedId: id });
  }

  res.setHeader("Allow", ["GET", "PATCH", "DELETE"]);
  return res.status(405).json({ success: false, error: "Method Not Allowed" });
}
