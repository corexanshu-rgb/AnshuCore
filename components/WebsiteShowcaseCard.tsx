import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Globe } from "lucide-react";
import type { Project } from "@/lib/types";

interface WebsiteShowcaseCardProps {
  project: Project;
  index?: number;
  visitLabel?: string;
  buildSimilarLabel?: string;
  staggered?: boolean;
  layout?: "unboxed-exhibition" | "card";
}

function BrowserFrameVisual({
  project,
  numLabel,
}: {
  project: Project;
  numLabel: string | null;
}) {
  const thumb = (project.thumbnail_url || "").trim();
  const isLocalOrSupa =
    thumb.startsWith("/") ||
    (thumb.startsWith("https://") && thumb.includes(".supabase.co"));

  const displayHost = project.live_url
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "");

  return (
    <div className="ac-browser-bevel rounded-2xl overflow-hidden bg-ceramic/85 transition duration-300 group-hover:-translate-y-1">
      <div className="flex items-center justify-between gap-2 border-b border-hairline bg-ceramic/90 px-3.5 py-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="h-2 w-2 rounded-full bg-crimsonTag/75" />
          <span className="h-2 w-2 rounded-full bg-royal/75" />
          <span className="h-2 w-2 rounded-full bg-emeraldTag/75" />
        </div>

        <div className="flex items-center gap-1 rounded-full border border-hairline bg-mist/75 px-2.5 py-0.5 text-[10px] font-medium text-ink truncate max-w-[160px]">
          <Globe className="h-2.5 w-2.5 shrink-0 text-royal" />
          <span className="truncate">{displayHost || project.slug}</span>
        </div>

        {numLabel ? (
          <span className="font-display text-[11px] font-extrabold text-royal shrink-0">
            {numLabel}
          </span>
        ) : (
          <span className="text-[10px] font-semibold text-steel shrink-0">
            {project.year}
          </span>
        )}
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-mist via-ceramic to-sage">
        {thumb ? (
          isLocalOrSupa ? (
            <Image
              src={thumb}
              alt={`${project.title} preview screenshot`}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-top"
            />
          ) : (
            <img
              src={thumb}
              alt={`${project.title} preview screenshot`}
              className="h-full w-full object-cover object-top"
            />
          )
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-4 sm:p-5 ac-grid-hairline">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldTag-soft px-2.5 py-0.5 text-[10px] font-semibold text-emeraldTag">
                <span className="h-1.5 w-1.5 rounded-full bg-emeraldTag" />
                Live Build
              </span>
              <span className="rounded-full border border-hairline bg-ceramic px-2 py-0.5 text-[10px] font-semibold text-steel">
                {project.year}
              </span>
            </div>

            <div className="rounded-xl border border-hairline bg-ceramic/92 p-3.5 shadow-ceramic">
              <p className="text-[10px] font-bold uppercase tracking-wider text-royal">
                {project.category}
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy">
                {project.title}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function WebsiteShowcaseCard({
  project,
  index,
  visitLabel = "Visit Live Site",
  buildSimilarLabel = "Build Similar",
  staggered = false,
  layout = "card",
}: WebsiteShowcaseCardProps) {
  const numLabel =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  const offsetClass =
    staggered && typeof index === "number" && index % 2 === 1
      ? "lg:mt-16"
      : "";

  // Exact d.png staggered unboxed exhibition mode (no enclosing white card box)
  if (layout === "unboxed-exhibition") {
    return (
      <article className={`group ${offsetClass}`}>
        <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <BrowserFrameVisual project={project} numLabel={numLabel} />
          </div>

          <div className="sm:col-span-5 space-y-3">
            {numLabel && (
              <span className="block font-display text-xs font-extrabold tracking-[0.16em] text-steel">
                {numLabel}
              </span>
            )}

            <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-navy">
              {project.title}
            </h3>

            {project.tech_stack.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {project.tech_stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-hairline bg-ceramic/78 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <p className="text-sm leading-relaxed text-ink line-clamp-2">
              {project.summary}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-hairline bg-ceramic/90 px-3.5 py-2 text-xs font-semibold text-navy shadow-ceramic hover:border-royal hover:text-royal transition"
                >
                  {visitLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}

              <Link
                href={`/contact?service=${encodeURIComponent(
                  `Similar to ${project.title}`
                )}`}
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-porcelain/90 px-3.5 py-2 text-xs font-semibold text-ink hover:border-royal hover:text-navy transition"
              >
                {buildSimilarLabel}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group ac-glass ac-glass-hover flex flex-col justify-between overflow-hidden ${offsetClass}`}
    >
      <div className="border-b border-hairline bg-porcelain/75 p-4 sm:p-5">
        <BrowserFrameVisual project={project} numLabel={numLabel} />
      </div>

      {/* Exhibition Metadata & Actions */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-royal-soft px-3 py-0.5 text-xs font-semibold text-royal">
                {project.category}
              </span>
              {project.featured && (
                <span className="rounded-full bg-roseTag-soft px-3 py-0.5 text-xs font-semibold text-roseTag">
                  Featured
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-steel">{project.year}</span>
          </div>

          <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-navy">
            {project.title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-ink">{project.summary}</p>

          {project.highlights.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
              {project.highlights.slice(0, 4).map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-navy">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emeraldTag" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {project.tech_stack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-xl border border-hairline bg-porcelain px-2.5 py-1 text-[11px] font-semibold text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-hairline pt-4">
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="ac-btn-primary flex-1 justify-center text-xs sm:text-sm"
            >
              {visitLabel}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}

          <Link
            href={`/contact?service=${encodeURIComponent(
              `Similar to ${project.title}`
            )}`}
            className="ac-btn-secondary px-4 text-xs sm:text-sm"
          >
            {buildSimilarLabel}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
