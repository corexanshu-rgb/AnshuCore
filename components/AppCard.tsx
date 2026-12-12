import Link from "next/link";
import { ArrowUpRight, Download, Star } from "lucide-react";
import AppIcon from "@/components/AppIcon";
import type { ApkItem } from "@/lib/types";

interface AppCardProps {
  app: ApkItem;
  downloadLabel?: string;
  detailsLabel?: string;
  compact?: boolean;
  hideRating?: boolean;
}

export default function AppCard({
  app,
  downloadLabel = "Download APK",
  detailsLabel = "Details",
  compact = false,
  hideRating = false,
}: AppCardProps) {
  const hasRealRating =
    !hideRating && typeof app.rating === "number" && app.rating > 0;

  // Compact horizontal ceramic-glass row matching d.png right-hand APK Vault column
  if (compact) {
    return (
      <article className="rounded-2xl bg-ceramic/86 backdrop-blur-md border border-ceramic/80 ring-1 ring-navy/10 shadow-ceramic px-5 py-4 flex items-center justify-between gap-4 transition hover:-translate-y-0.5 hover:shadow-ceramicLg">
        <div className="flex items-center gap-3.5 min-w-0">
          <Link href={`/apps/${app.slug}`} className="shrink-0">
            <AppIcon
              name={app.name}
              iconUrl={app.icon_url}
              category={app.category}
              size="sm"
            />
          </Link>

          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-navy truncate">
              <Link href={`/apps/${app.slug}`} className="hover:text-royal transition">
                {app.name}
              </Link>
            </h3>
            <p className="mt-0.5 text-xs font-medium text-steel truncate">
              {app.category} &bull; v{app.version} &bull; {app.size_formatted}
            </p>
          </div>
        </div>

        <a
          href={`/api/download/${app.slug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-royal hover:bg-royal-hover px-4 py-2 text-xs font-semibold text-paper shadow-blueGlow transition min-h-[38px]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{downloadLabel}</span>
        </a>
      </article>
    );
  }

  return (
    <article className="ac-glass ac-glass-hover flex flex-col justify-between p-6">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <Link href={`/apps/${app.slug}`} className="shrink-0">
              <AppIcon
                name={app.name}
                iconUrl={app.icon_url}
                category={app.category}
                size="md"
              />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full border border-hairline bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                  {app.category}
                </span>
                {app.is_featured && (
                  <span className="rounded-full bg-crimsonTag-soft px-2.5 py-0.5 text-[11px] font-bold text-crimsonTag">
                    Featured
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-navy truncate">
                <Link href={`/apps/${app.slug}`} className="hover:text-royal transition">
                  {app.name}
                </Link>
              </h3>
            </div>
          </div>

          {hasRealRating && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emeraldTag-soft px-2.5 py-1 text-xs font-bold text-emeraldTag">
              <Star className="h-3.5 w-3.5 fill-emeraldTag text-emeraldTag" />
              {app.rating?.toFixed(1)}
            </span>
          )}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink line-clamp-2">
          {app.tagline || app.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-steel">
          <span className="rounded-xl border border-hairline bg-porcelain px-2.5 py-1 font-medium">
            v{app.version}
          </span>
          <span className="rounded-xl border border-hairline bg-porcelain px-2.5 py-1 font-medium">
            {app.size_formatted}
          </span>
          <span className="rounded-xl border border-hairline bg-porcelain px-2.5 py-1 font-medium">
            {app.download_count.toLocaleString()} downloads
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2.5 border-t border-hairline pt-4">
        <a
          href={`/api/download/${app.slug}`}
          className="ac-btn-primary flex-1 justify-center px-4 py-2 text-xs sm:text-sm"
        >
          <Download className="h-4 w-4" />
          {downloadLabel}
        </a>
        <Link
          href={`/apps/${app.slug}`}
          className="ac-btn-secondary px-4 py-2 text-xs sm:text-sm"
        >
          {detailsLabel}
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
