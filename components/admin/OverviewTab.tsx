import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Download,
  Globe,
  Inbox,
  RefreshCw,
  Smartphone,
  Star,
} from "lucide-react";
import type { AdminTabKey, NotifyFn } from "@/components/admin/adminTypes";

interface OverviewData {
  kpis: {
    projects: number;
    publishedProjects: number;
    apks: number;
    publishedApks: number;
    totalDownloads: number;
    enquiriesTotal: number;
    newEnquiries: number;
    reviewsTotal: number;
    pendingReviews: number;
    views30d: number;
    todayViews: number;
  };
  dailyChart: Array<{ date: string; label: string; views: number }>;
  topPages: Array<{ path: string; views: number; share: number }>;
  topApks: Array<{
    id: string;
    name: string;
    slug: string;
    version: string;
    download_count: number;
    published: boolean;
  }>;
}

interface OverviewTabProps {
  onNavigateTab: (tab: AdminTabKey) => void;
  notify: NotifyFn;
}

export default function OverviewTab({ onNavigateTab, notify }: OverviewTabProps) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed loading overview telemetry.");
      } else {
        setData(json);
      }
    } catch {
      notify("error", "Could not reach analytics endpoint.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (loading && !data) {
    return (
      <div className="ac-glass p-8 text-center text-sm text-steel">
        Loading live Supabase telemetry...
      </div>
    );
  }

  const kpis = data?.kpis;
  const chart = data?.dailyChart || [];
  const maxViews = Math.max(1, ...chart.map((d) => d.views));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Studio Telemetry Overview
          </h2>
          <p className="text-xs sm:text-sm text-ink">
            Live database metrics from Supabase tables and 30-day first-party route traffic.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="ac-btn-secondary px-4 py-2 text-xs min-h-[40px]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Telemetry
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => onNavigateTab("websites")}
          className="ac-glass ac-glass-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-royal-soft p-2 text-royal">
              <Globe className="h-4 w-4" />
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-steel" />
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-navy">
            {kpis?.publishedProjects ?? 0}{" "}
            <span className="text-xs font-medium text-steel">/ {kpis?.projects ?? 0}</span>
          </p>
          <p className="text-xs font-semibold text-steel">Published Websites</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("apks")}
          className="ac-glass ac-glass-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-emeraldTag-soft p-2 text-emeraldTag">
              <Smartphone className="h-4 w-4" />
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-steel" />
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-navy">
            {kpis?.publishedApks ?? 0}{" "}
            <span className="text-xs font-medium text-steel">/ {kpis?.apks ?? 0}</span>
          </p>
          <p className="text-xs font-semibold text-steel">Published APKs</p>
        </button>

        <div className="ac-glass p-5">
          <span className="inline-flex rounded-full bg-mist p-2 text-navy">
            <Download className="h-4 w-4" />
          </span>
          <p className="mt-3 font-display text-2xl font-extrabold text-navy">
            {(kpis?.totalDownloads ?? 0).toLocaleString()}
          </p>
          <p className="text-xs font-semibold text-steel">Total APK Downloads</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("inbox_reviews")}
          className="ac-glass ac-glass-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-roseTag-soft p-2 text-roseTag">
              <Inbox className="h-4 w-4" />
            </span>
            {(kpis?.newEnquiries ?? 0) > 0 && (
              <span className="rounded-full bg-crimsonTag-soft px-2 py-0.5 text-[10px] font-bold text-crimsonTag">
                {kpis?.newEnquiries} New
              </span>
            )}
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-navy">
            {kpis?.enquiriesTotal ?? 0}
          </p>
          <p className="text-xs font-semibold text-steel">Total Enquiries</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("inbox_reviews")}
          className="ac-glass ac-glass-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-emeraldTag-soft p-2 text-emeraldTag">
              <Star className="h-4 w-4" />
            </span>
            {(kpis?.pendingReviews ?? 0) > 0 && (
              <span className="rounded-full bg-royal-soft px-2 py-0.5 text-[10px] font-bold text-royal">
                {kpis?.pendingReviews} Pending
              </span>
            )}
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-navy">
            {kpis?.reviewsTotal ?? 0}
          </p>
          <p className="text-xs font-semibold text-steel">Community Reviews</p>
        </button>
      </div>

      {/* 30-Day Analytics Chart */}
      <div className="ac-glass p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-royal" />
            <h3 className="font-display text-lg font-bold text-navy">
              30-Day Public Route Traffic
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="text-steel">
              Today: <strong className="text-navy">{kpis?.todayViews ?? 0}</strong>
            </span>
            <span className="text-steel">
              30d Total: <strong className="text-royal">{kpis?.views30d ?? 0}</strong>
            </span>
          </div>
        </div>

        <div className="mt-6 flex h-44 items-end gap-1 sm:gap-1.5 border-b border-hairline pb-2">
          {chart.map((bar) => {
            const pct = Math.max(4, Math.round((bar.views / maxViews) * 100));
            return (
              <div
                key={bar.date}
                title={`${bar.label}: ${bar.views} views`}
                className="group relative flex-1 flex flex-col items-center justify-end h-full"
              >
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full rounded-t-md bg-royal/75 transition-all group-hover:bg-royal"
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-steel">
          <span>{chart[0]?.label || "30d ago"}</span>
          <span>{chart[Math.floor(chart.length / 2)]?.label || ""}</span>
          <span>{chart[chart.length - 1]?.label || "Today"}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ac-glass p-6">
          <h3 className="font-display text-lg font-bold text-navy">
            Top Public Routes (30d)
          </h3>
          {(data?.topPages || []).length > 0 ? (
            <div className="mt-4 space-y-3">
              {data?.topPages.map((pg) => (
                <div key={pg.path} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-navy truncate">{pg.path}</span>
                    <span className="text-steel">
                      {pg.views.toLocaleString()} ({pg.share}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-mist">
                    <div
                      style={{ width: `${Math.max(4, pg.share)}%` }}
                      className="h-full rounded-full bg-royal"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-steel">
              No route views recorded yet in analytics_daily.
            </p>
          )}
        </div>

        <div className="ac-glass p-6">
          <h3 className="font-display text-lg font-bold text-navy">
            Top Downloaded APKs
          </h3>
          {(data?.topApks || []).length > 0 ? (
            <div className="mt-4 space-y-2.5">
              {data?.topApks.map((apk) => (
                <div
                  key={apk.id}
                  className="flex items-center justify-between rounded-2xl border border-hairline bg-porcelain px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-navy truncate">{apk.name}</p>
                    <p className="text-steel">
                      v{apk.version} &middot; {apk.published ? "Published" : "Draft"}
                    </p>
                  </div>
                  <span className="rounded-full bg-emeraldTag-soft px-3 py-1 font-bold text-emeraldTag shrink-0">
                    {apk.download_count.toLocaleString()} installs
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-steel">No APKs published yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
