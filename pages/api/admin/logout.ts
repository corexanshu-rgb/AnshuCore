import type { NextApiRequest, NextApiResponse } from "next";
import { clearAdminSessionCookies } from "../../../lib/adminAuth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  clearAdminSessionCookies(res);
  return res.status(200).json({ success: true });
}
