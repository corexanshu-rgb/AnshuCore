import type { NextApiRequest, NextApiResponse } from "next";
import { getSupabaseClient } from "../../lib/supabase";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return res.status(200).json({
      ok: true,
      configured: false,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const { error } = await supabase.from("site_settings").select("key").limit(1);
    if (error) {
      console.error("[api/keep-alive] supabase error:", error.message);
      return res.status(500).json({
        ok: false,
        configured: true,
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }
    return res.status(200).json({
      ok: true,
      configured: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[api/keep-alive] exception:", err);
    return res.status(500).json({
      ok: false,
      configured: true,
      error: "Keep-alive query exception.",
      timestamp: new Date().toISOString(),
    });
  }
}
