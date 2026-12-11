import type { NextApiRequest, NextApiResponse } from "next";
import { getSupabaseAdmin } from "../../lib/supabase";
import { getClientIp } from "../../lib/adminAuth";
import {
  checkRateLimit,
  isValidEmail,
  sanitizeRichMultiline,
  sanitizeText,
} from "../../lib/validation";
import type { EnquirySource } from "../../lib/types";

const ALLOWED_SOURCES: EnquirySource[] = ["quote", "contact", "support"];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      error: `Too many submissions. Please wait ${rate.retryAfterSec} seconds before retrying.`,
    });
  }

  const body = req.body || {};
  const rawSource = sanitizeText(body.source, 20).toLowerCase() as EnquirySource;
  const source: EnquirySource = ALLOWED_SOURCES.includes(rawSource)
    ? rawSource
    : "contact";

  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const phone = sanitizeText(body.phone, 32);
  const service = sanitizeText(body.service, 120) || "General Enquiry";
  const timeline = sanitizeText(body.timeline, 120);
  const subject = sanitizeText(body.subject, 200);
  const rawMessage = sanitizeRichMultiline(body.message, 4000);
  const message =
    source === "quote" && rawMessage.length < 6
      ? `Project Quote Scope: ${service}${timeline ? ` (${timeline})` : ""}`
      : rawMessage;

  if (!name || name.length < 2) {
    return res.status(400).json({
      success: false,
      error: "Please enter your name.",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      error: "Please provide a valid email address.",
    });
  }

  if (source !== "quote" && (!message || message.length < 6)) {
    return res.status(400).json({
      success: false,
      error: "Please include at least a brief description (minimum 6 characters).",
    });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(503).json({
      success: false,
      error: "Enquiry inbox service is not configured yet.",
    });
  }

  const { data, error } = await admin
    .from("enquiries")
    .insert({
      source,
      name,
      email,
      phone,
      service,
      timeline,
      subject: subject || `${source.toUpperCase()} enquiry from ${name}`,
      message,
      status: "New",
    })
    .select("id")
    .single();

  if (error) {
    return res.status(400).json({
      success: false,
      error: error.message || "Could not submit your request.",
    });
  }

  return res.status(201).json({
    success: true,
    enquiryId: data?.id,
    message: "Thank you! Your inquiry has been received cleanly.",
  });
}
