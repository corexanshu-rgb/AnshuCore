import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import type { GetStaticPaths, GetStaticProps } from "next";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Send,
  Share2,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Layout from "@/components/Layout";
import AppIcon from "@/components/AppIcon";
import AppCard from "@/components/AppCard";
import { getPublicSiteData } from "@/lib/publicData";
import type { ApkItem, PublicSitePayload, Review } from "@/lib/types";

interface AppDetailProps {
  data: PublicSitePayload;
  app: ApkItem;
  appReviews: Review[];
  relatedApps: ApkItem[];
}

export default function AppDetailPage({
  data,
  app,
  appReviews,
  relatedApps,
}: AppDetailProps) {
  const { settings } = data;
  const { hero, navigation, profile, seo_legal } = settings;

  const [copied, setCopied] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [sendingReview, setSendingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const screenshots = app.screenshots || [];
  const hasRealRating = typeof app.rating === "number" && app.rating > 0;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight" && screenshots.length > 0) {
        setLightboxIdx((p) => (p === null ? 0 : (p + 1) % screenshots.length));
      } else if (e.key === "ArrowLeft" && screenshots.length > 0) {
        setLightboxIdx((p) =>
          p === null ? 0 : (p - 1 + screenshots.length) % screenshots.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, screenshots.length]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReviewSuccess(null);
    setReviewError(null);

    if (!userName.trim() || comment.trim().length < 5) {
      setReviewError("Please provide your display name and a short review comment.");
      return;
    }

    setSendingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apk_slug: app.slug,
          apk_name: app.name,
          user_name: userName.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setReviewError(json.error || "Unable to submit review.");
      } else {
        setReviewSuccess(
          json.message || "Thank you! Your review will appear after moderation."
        );
        setUserName("");
        setComment("");
        setRating(5);
      }
    } catch {
      setReviewError("Network error submitting review.");
    } finally {
      setSendingReview(false);
    }
  };

  const canonicalBase = (seo_legal.canonicalBase || "https://anshucore.in").replace(
    /\/+$/,
    ""
  );
  const softwareLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    operatingSystem: `Android (${app.min_android})`,
    applicationCategory: app.category,
    softwareVersion: app.version,
    author: {
      "@type": "Person",
      name: app.developer || profile.founderName,
    },
    url: `${canonicalBase}/apps/${app.slug}`,
  };

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: `${app.name} APK v${app.version}`,
        description: app.tagline || app.description,
        path: `/apps/${app.slug}`,
        image: app.icon_url || seo_legal.ogImage,
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "APK Vault", path: "/apps" },
          { name: app.name, path: `/apps/${app.slug}` },
        ],
        extraJsonLd: softwareLd,
      }}
    >
      <section className="py-10 sm:py-14">
        <div className="site-container space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-steel">
            <Link href="/" className="hover:text-royal">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/apps" className="hover:text-royal">
              APK Vault
            </Link>{" "}
            / <span className="text-navy font-semibold">{app.name}</span>
          </nav>

          <div className="ac-glass p-6 sm:p-9 space-y-7">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4 sm:gap-6">
                <AppIcon
                  name={app.name}
                  iconUrl={app.icon_url}
                  category={app.category}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-royal-soft px-3 py-0.5 text-xs font-semibold text-royal">
                      {app.category}
                    </span>
                    {app.is_featured && (
                      <span className="rounded-full bg-crimsonTag-soft px-3 py-0.5 text-xs font-semibold text-crimsonTag">
                        Spotlight Build
                      </span>
                    )}
                    {hasRealRating && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emeraldTag-soft px-3 py-0.5 text-xs font-bold text-emeraldTag">
                        <Star className="h-3.5 w-3.5 fill-emeraldTag text-emeraldTag" />
                        {app.rating?.toFixed(1)} ({app.review_count || appReviews.length})
                      </span>
                    )}
                  </div>

                  <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                    {app.name}
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-ink">
                    {app.tagline}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-steel">
                    Developer: <span className="text-navy">{app.developer}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a href={`/api/download/${app.slug}`} className="ac-btn-primary">
                  <Download className="h-4 w-4" />
                  {hero.downloadApkLabel || "Download APK"} ({app.size_formatted})
                </a>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="ac-btn-secondary"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emeraldTag" />
                      Copied Link
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" />
                      Share
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-hairline pt-6 sm:grid-cols-4">
              <div className="rounded-2xl border border-hairline bg-porcelain p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                  Version
                </p>
                <p className="mt-1 font-display text-base font-bold text-navy">
                  v{app.version}
                </p>
              </div>
              <div className="rounded-2xl border border-hairline bg-porcelain p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                  Package Size
                </p>
                <p className="mt-1 font-display text-base font-bold text-navy">
                  {app.size_formatted}
                </p>
              </div>
              <div className="rounded-2xl border border-hairline bg-porcelain p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                  Android OS
                </p>
                <p className="mt-1 font-display text-base font-bold text-navy">
                  {app.min_android}
                </p>
              </div>
              <div className="rounded-2xl border border-hairline bg-porcelain p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                  Total Installs
                </p>
                <p className="mt-1 font-display text-base font-bold text-navy">
                  {app.download_count.toLocaleString()} ({app.age_rating})
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="site-container grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            {screenshots.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-navy">
                  App Screenshots
                </h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {screenshots.map((shotUrl, idx) => {
                    const isLocalOrSupa =
                      shotUrl.startsWith("/") || shotUrl.includes(".supabase.co");
                    return (
                      <button
                        key={`${shotUrl}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-hairline bg-ceramic shadow-ceramic transition hover:-translate-y-0.5"
                      >
                        {isLocalOrSupa ? (
                          <Image
                            src={shotUrl}
                            alt={`${app.name} screenshot ${idx + 1}`}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover"
                          />
                        ) : (
                          <img
                            src={shotUrl}
                            alt={`${app.name} screenshot ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="ac-glass p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-bold text-navy">
                Overview
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink whitespace-pre-line">
                {app.description}
              </p>

              {app.features.length > 0 && (
                <div className="border-t border-hairline pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-steel">
                    Key Capabilities
                  </h3>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {app.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-navy"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emeraldTag" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {app.changelog.length > 0 && (
              <div className="ac-glass p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-2xl font-bold text-navy">
                  Release Changelog
                </h2>
                <div className="space-y-4">
                  {app.changelog.map((entry, idx) => (
                    <div
                      key={`${entry.version}-${idx}`}
                      className="rounded-2xl border border-hairline bg-porcelain p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-royal-soft px-3 py-0.5 text-xs font-bold text-royal">
                          v{entry.version}
                        </span>
                        <span className="text-xs font-medium text-steel">
                          {entry.date}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-ink whitespace-pre-line">
                        {entry.notes}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="ac-glass p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-navy">
                  Verified Reviews
                </h2>
                {hasRealRating && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag">
                    <Star className="h-3.5 w-3.5 fill-emeraldTag text-emeraldTag" />
                    {app.rating?.toFixed(1)}
                  </span>
                )}
              </div>

              {appReviews.length > 0 ? (
                <div className="space-y-4">
                  {appReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-hairline bg-porcelain p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-navy">{rev.user_name}</p>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating
                                  ? "fill-emeraldTag text-emeraldTag"
                                  : "text-hairline"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-ink">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-steel">
                  No verified reviews yet for {app.name}.
                </p>
              )}

              <form
                onSubmit={handleReviewSubmit}
                className="space-y-4 border-t border-hairline pt-6"
              >
                <h3 className="font-display text-lg font-bold text-navy">
                  Write a Review
                </h3>

                {reviewSuccess && (
                  <div className="flex items-start gap-2 rounded-xl border border-emeraldTag/25 bg-emeraldTag-soft p-3 text-xs font-medium text-emeraldTag">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{reviewSuccess}</span>
                  </div>
                )}

                {reviewError && (
                  <div className="flex items-start gap-2 rounded-xl border border-crimsonTag/25 bg-crimsonTag-soft p-3 text-xs font-medium text-crimsonTag">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Display name"
                      className="ac-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Rating
                    </label>
                    <div className="flex items-center gap-2 pt-1.5">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setRating(starVal)}
                          aria-label={`Rate ${starVal} out of 5 stars`}
                          className="rounded-lg p-1 hover:bg-mist transition"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              starVal <= rating
                                ? "fill-emeraldTag text-emeraldTag"
                                : "text-steel/40"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Comment *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={`Share your feedback on ${app.name}...`}
                    className="ac-input text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sendingReview}
                  className="ac-btn-primary text-sm disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {sendingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="ac-glass p-6 space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag">
                <ShieldCheck className="h-4 w-4" />
                Direct HTTPS Release
              </span>
              <h2 className="font-display text-lg font-bold text-navy">
                Clean Installation
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-ink">
                Official AnshuCore APK files are delivered cleanly without trackers. Allow browser package installation when prompted by Android.
              </p>
              <Link
                href="/support"
                className="inline-block text-xs font-bold text-royal hover:underline"
              >
                Installation Support &rarr;
              </Link>
            </div>

            {relatedApps.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-bold text-navy">
                  More APKs
                </h2>
                <div className="space-y-4">
                  {relatedApps.map((rel) => (
                    <AppCard
                      key={rel.id}
                      app={rel}
                      downloadLabel={hero.downloadApkLabel}
                      detailsLabel={hero.detailsLabel}
                    />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <AnimatePresence>
        {lightboxIdx !== null && screenshots[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${app.name} screenshot preview`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close Screenshot Lightbox"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy shadow-ceramicLg"
            >
              <X className="h-5 w-5" />
            </button>

            {screenshots.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + screenshots.length) % screenshots.length
                  )
                }
                aria-label="Previous Screenshot"
                className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy shadow-ceramicLg"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <motion.div
              key={lightboxIdx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative max-h-[84vh] max-w-[90vw] overflow-hidden rounded-2xl border border-hairline bg-ceramic p-2 shadow-ceramicLg"
            >
              <img
                src={screenshots[lightboxIdx]}
                alt={`${app.name} screenshot ${lightboxIdx + 1}`}
                className="max-h-[80vh] w-auto rounded-xl object-contain"
              />
            </motion.div>

            {screenshots.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % screenshots.length)
                }
                aria-label="Next Screenshot"
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy shadow-ceramicLg"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const data = await getPublicSiteData();
  return {
    paths: data.apks.map((a) => ({ params: { slug: a.slug } })),
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<AppDetailProps> = async ({
  params,
}) => {
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const data = await getPublicSiteData();
  const app = data.apks.find((item) => item.slug === slug);

  if (!app) {
    return { notFound: true };
  }

  const appReviews = data.reviews.filter((r) => r.apk_slug === app.slug);
  const relatedApps = data.apks
    .filter((item) => item.slug !== app.slug)
    .slice(0, 2);

  return {
    props: {
      data,
      app,
      appReviews,
      relatedApps,
    },
    revalidate: 300,
  };
};
