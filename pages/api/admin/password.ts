import type { NextApiRequest, NextApiResponse } from "next";
import { createSupabaseAuthClient, getSupabaseAdmin } from "../../../lib/supabase";
import { requireAdmin } from "../../../lib/adminAuth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  const admin = getSupabaseAdmin();
  const authClient = createSupabaseAuthClient();
  if (!admin || !authClient) {
    return res.status(503).json({
      success: false,
      error: "Supabase Auth administration service is unavailable.",
    });
  }

  const currentPassword =
    typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword =
    typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  const confirmPassword =
    typeof req.body?.confirmPassword === "string" ? req.body.confirmPassword : "";

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      error: "Current password and new password are required.",
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      error: "New password must be at least 8 characters long.",
    });
  }

  if (confirmPassword && newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      error: "New password confirmation does not match.",
    });
  }

  const { error: verifyErr } = await authClient.auth.signInWithPassword({
    email: session.user.email,
    password: currentPassword,
  });

  if (verifyErr) {
    return res.status(401).json({
      success: false,
      error: "Current password is incorrect.",
    });
  }

  const { error: updateErr } = await admin.auth.admin.updateUserById(
    session.user.id,
    { password: newPassword }
  );

  if (updateErr) {
    return res.status(400).json({
      success: false,
      error: updateErr.message || "Could not update administrator password.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Administrator password updated successfully.",
  });
}
