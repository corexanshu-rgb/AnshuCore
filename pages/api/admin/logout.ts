import type { NextApiRequest, NextApiResponse } from "next";
import { clearAdminSessionCookies, isSameOriginMutation } from "../../../lib/adminAuth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  if (!isSameOriginMutation(req)) {
    return res.status(403).json({
      success: false,
      error: "Forbidden. Cross-origin request blocked.",
    });
  }

  clearAdminSessionCookies(res);
  return res.status(200).json({ success: true });
}
