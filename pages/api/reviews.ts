import type { NextApiRequest, NextApiResponse } from "next";
import { getSupabaseAdmin } from "../../lib/supabase";
import { getClientIp } from "../../lib/adminAuth";
import {
  checkRateLimit,
  sanitizeRichMultiline,
  sanitizeText,
  toSlug,
} from "../../lib/validation";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(`review:${ip}`, 1, 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      error: `Please wait ${rate.retryAfterSec} seconds before posting another review.`,
    });
  }

  const body = req.body || {};
  const apkSlug = toSlug(sanitizeText(body.apk_slug, 100), "");
  const apkName = sanitizeText(body.apk_name, 120);
  const userName = sanitizeText(body.user_name, 80);
  const comment = sanitizeRichMultiline(body.comment, 800);
  const ratingNum = Math.round(Number(body.rating));

  if (!apkSlug) {
    return res.status(400).json({
      success: false,
      error: "Application identifier is required.",
    });
  }
  if (!userName || userName.length < 2) {
    return res.status(400).json({
      success: false,
      error: "Please enter your display name.",
    });
  }
  if (!Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({
      success: false,
      error: "Rating must be between 1 and 5.",
    });
  }
  if (!comment || comment.length < 5) {
    return res.status(400).json({
      success: false,
      error: "Please write a short comment (minimum 5 characters).",
    });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(503).json({
      success: false,
      error: "Reviews service is not configured yet.",
    });
  }

  const { error } = await admin.from("reviews").insert({
    apk_slug: apkSlug,
    apk_name: apkName || apkSlug,
    user_name: userName,
    rating: ratingNum,
    comment,
    status: "Pending",
  });

  if (error) {
    return res.status(400).json({
      success: false,
      error: error.message || "Could not submit review.",
    });
  }

  return res.status(201).json({
    success: true,
    message: "Thank you! Your review has been queued for approval.",
  });
}
