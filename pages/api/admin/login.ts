import type { NextApiRequest, NextApiResponse } from "next";
import { createSupabaseAuthClient } from "../../../lib/supabase";
import {
  getClientIp,
  isAuthorizedAdmin,
  isSameOriginMutation,
  setAdminSessionCookies,
} from "../../../lib/adminAuth";
import { checkRateLimit, isValidEmail, sanitizeText } from "../../../lib/validation";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  if (!isSameOriginMutation(req)) {
    return res.status(403).json({
      success: false,
      error: "Forbidden. Cross-origin authentication blocked.",
    });
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      error: `Too many login attempts. Retry in ${rate.retryAfterSec} seconds.`,
    });
  }

  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: "Email address and password are required.",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      error: "Please enter a valid administrator email address.",
    });
  }

  const authClient = createSupabaseAuthClient();
  if (!authClient) {
    return res.status(503).json({
      success: false,
      error:
        "Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    });
  }

  try {
    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data?.session || !data.user) {
      return res.status(401).json({
        success: false,
        error: "Invalid administrator email or password.",
      });
    }

    if (!isAuthorizedAdmin(data.user)) {
      return res.status(403).json({
        success: false,
        error: "Forbidden. This account is not authorized for studio admin access.",
      });
    }

    setAdminSessionCookies(
      res,
      data.session.access_token,
      data.session.refresh_token,
      data.session.expires_in
    );

    return res.status(200).json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email || email,
        role: "Administrator",
      },
    });
  } catch (err) {
    console.error("[api/admin/login] error:", err);
    return res.status(500).json({
      success: false,
      error: "Unexpected authentication error. Please try again.",
    });
  }
}
