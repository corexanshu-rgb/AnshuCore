import type { NextApiRequest, NextApiResponse } from "next";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(503).json({
      success: false,
      error: "Supabase database is not configured.",
    });
  }

  try {
    const now = new Date();
    const startDate = new Date(now.getTime() - 29 * 86400000);
    const startIso = startDate.toISOString().split("T")[0];
    const todayIso = now.toISOString().split("T")[0];

    const [projectsRes, apksRes, enquiriesRes, reviewsRes, analyticsRes] =
      await Promise.all([
        admin.from("projects").select("id, published, featured"),
        admin
          .from("apks")
          .select("id, name, slug, version, download_count, published, is_featured"),
        admin.from("enquiries").select("id, status, source"),
        admin.from("reviews").select("id, status"),
        admin
          .from("analytics_daily")
          .select("day, path, views")
          .gte("day", startIso),
      ]);

    const queryError =
      projectsRes.error ||
      apksRes.error ||
      enquiriesRes.error ||
      reviewsRes.error ||
      analyticsRes.error;

    if (queryError) {
      console.error("[api/admin/overview] supabase query error:", queryError.message);
      return res.status(500).json({
        success: false,
        error: queryError.message || "Failed querying studio analytics.",
      });
    }

    const projectsList = projectsRes.data || [];
    const apksList = apksRes.data || [];
    const enquiriesList = enquiriesRes.data || [];
    const reviewsList = reviewsRes.data || [];
    const analyticsRows = analyticsRes.data || [];

    const totalDownloads = apksList.reduce(
      (sum, apk) => sum + (Number(apk.download_count) || 0),
      0
    );
    const newEnquiries = enquiriesList.filter((e) => e.status === "New").length;
    const pendingReviews = reviewsList.filter((r) => r.status === "Pending").length;

    const dailyMap = new Map<string, number>();
    const pathMap = new Map<string, number>();
    let totalViews30d = 0;
    let todayViews = 0;

    for (const row of analyticsRows) {
      const views = Number(row.views) || 0;
      const dayKey = String(row.day).slice(0, 10);
      const pathKey = String(row.path || "/");

      totalViews30d += views;
      if (dayKey === todayIso) {
        todayViews += views;
      }
      dailyMap.set(dayKey, (dailyMap.get(dayKey) || 0) + views);
      pathMap.set(pathKey, (pathMap.get(pathKey) || 0) + views);
    }

    const dailyChart: Array<{ date: string; label: string; views: number }> = [];
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      dailyChart.push({
        date: dateStr,
        label,
        views: dailyMap.get(dateStr) || 0,
      });
    }

    const topPages = Array.from(pathMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([path, views]) => ({
        path,
        views,
        share: totalViews30d > 0 ? Math.round((views / totalViews30d) * 100) : 0,
      }));

    const topApks = [...apksList]
      .sort((a, b) => (Number(b.download_count) || 0) - (Number(a.download_count) || 0))
      .slice(0, 5);

    return res.status(200).json({
      success: true,
      kpis: {
        projects: projectsList.length,
        publishedProjects: projectsList.filter((p) => p.published).length,
        apks: apksList.length,
        publishedApks: apksList.filter((a) => a.published).length,
        totalDownloads,
        enquiriesTotal: enquiriesList.length,
        newEnquiries,
        reviewsTotal: reviewsList.length,
        pendingReviews,
        views30d: totalViews30d,
        todayViews,
      },
      dailyChart,
      topPages,
      topApks,
    });
  } catch (err) {
    console.error("[api/admin/overview] error:", err);
    return res.status(500).json({
      success: false,
      error: "Failed loading analytics overview.",
    });
  }
}
