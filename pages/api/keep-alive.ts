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
    await supabase.from("site_settings").select("key").limit(1);
    return res.status(200).json({
      ok: true,
      configured: true,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(200).json({
      ok: true,
      configured: false,
      timestamp: new Date().toISOString(),
    });
  }
}
