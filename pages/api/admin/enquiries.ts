import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";
import { sanitizeRichMultiline, sanitizeText } from "../../../lib/validation";
import type { EnquiryStatus } from "../../../lib/types";

const ALLOWED_STATUSES: EnquiryStatus[] = [
  "New",
  "In Progress",
  "Replied",
  "Archived",
];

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
    const sourceFilter = sanitizeText(
      Array.isArray(req.query.source) ? req.query.source[0] : req.query.source,
      30
    ).toLowerCase();
    const statusFilter = sanitizeText(
      Array.isArray(req.query.status) ? req.query.status[0] : req.query.status,
      30
    );

    let query = admin
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (sourceFilter && sourceFilter !== "all") {
      query = query.eq("source", sourceFilter);
    }
    if (statusFilter && statusFilter.toLowerCase() !== "all") {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    return res.status(200).json({ success: true, enquiries: data || [] });
  }

  if (req.method === "PATCH") {
    const body = req.body || {};
    const id = sanitizeText(body.id, 80);
    if (!id) {
      return res.status(400).json({ success: false, error: "Enquiry ID is required." });
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (body.status !== undefined) {
      const nextStatus = sanitizeText(body.status, 30) as EnquiryStatus;
      if (!ALLOWED_STATUSES.includes(nextStatus)) {
        return res.status(400).json({
          success: false,
          error: "Invalid enquiry status.",
        });
      }
      updates.status = nextStatus;
    }

    if (body.admin_notes !== undefined) {
      updates.admin_notes = sanitizeRichMultiline(body.admin_notes, 2000);
    }

    const { data, error } = await admin
      .from("enquiries")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    return res.status(200).json({ success: true, enquiry: data });
  }

  if (req.method === "DELETE") {
    const id = sanitizeText(
      Array.isArray(req.query.id) ? req.query.id[0] : req.query.id || req.body?.id,
      80
    );
    if (!id) {
      return res.status(400).json({ success: false, error: "Enquiry ID is required." });
    }

    const { error } = await admin.from("enquiries").delete().eq("id", id);
    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    return res.status(200).json({ success: true, deletedId: id });
  }

  res.setHeader("Allow", ["GET", "PATCH", "DELETE"]);
  return res.status(405).json({ success: false, error: "Method Not Allowed" });
}
