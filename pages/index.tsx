import { Fragment, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Send,
  Star,
} from "lucide-react";
import Layout from "@/components/Layout";
import HeroGlassSlab from "@/components/HeroGlassSlab";
import WebsiteShowcaseCard from "@/components/WebsiteShowcaseCard";
import AppCard from "@/components/AppCard";
import AppIcon from "@/components/AppIcon";
import { getAccentStyles, StudioLightIcon } from "@/lib/iconRegistry";
import { getPublicSiteData } from "@/lib/publicData";
import type {
  CeramicAccent,
  HomeSectionConfig,
  PublicSitePayload,
  StudioIconName,
} from "@/lib/types";

function WhatsAppSvg({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.95c0 2.11.55 4.16 1.6 5.98L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.6 0 11.96-5.36 11.96-11.95 0-3.19-1.24-6.19-3.51-8.42ZM12.07 21.84h-.01a9.89 9.89 0 0 1-5.05-1.39l-.36-.22-3.7.97.99-3.6-.24-.37a9.86 9.86 0 0 1-1.52-5.28c0-5.47 4.46-9.92 9.95-9.92 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.91 7.02c0 5.47-4.46 9.92-9.93 9.92Zm5.45-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.1 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z"
        fill="currentColor"
      />
    </svg>
  );
}

interface HomePageProps {
  data: PublicSitePayload;
}

const TRUST_ICON_CONFIG: Array<{
  src: string;
  icon: StudioIconName;
  accent: CeramicAccent;
}> = [
  { src: "/icons-3d/web-code.webp", icon: "Code2", accent: "blue" },
  { src: "/icons-3d/mainpuri-pin.webp", icon: "MapPin", accent: "green" },
  { src: "/icons-3d/support-chat.webp", icon: "MessageCircle", accent: "pink" },
];

function TrustBadgeWebpTile({
  src,
  alt,
  fallbackIcon,
  accent,
}: {
  src: string;
  alt: string;
  fallbackIcon: StudioIconName;
  accent: CeramicAccent;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return <StudioLightIcon name={fallbackIcon} accent={accent} size="sm" />;
  }

  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ceramic/85 border border-ceramic/80 ring-1 ring-navy/10 shadow-sm p-1.5 overflow-hidden">
      <Image
        src={src}
        alt={alt}
        width={40}
        height={40}
        sizes="40px"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export default function HomePage({ data }: HomePageProps) {
  const { settings, projects, apks, reviews } = data;
  const {
    layout_config,
    navigation,
    hero,
    services,
    mainpuri_seo,
    quote_builder,
    profile,
    seo_legal,
  } = settings;

  // Ordered & enabled homepage sections strictly controlled by Admin layout_config
  const orderedSections = useMemo(
    () =>
      [...(layout_config.sections || [])]
        .filter((s) => s.enabled)
        .sort((a, b) => a.order - b.order),
    [layout_config.sections]
  );

  // Featured websites (falls back to published list only from Supabase rows, never fake seeds)
  const featuredProjects = useMemo(() => {
    const flagged = projects.filter((p) => p.featured);
    return flagged.length > 0 ? flagged : projects.slice(0, 4);
  }, [projects]);

  const spotlightApk = useMemo(
    () => apks.find((a) => a.is_featured) || apks[0] || null,
    [apks]
  );
  const secondaryApks = useMemo(
    () => (spotlightApk ? apks.filter((a) => a.id !== spotlightApk.id).slice(0, 3) : []),
    [apks, spotlightApk]
  );

  // Quote Builder State
  const [selectedServices, setSelectedServices] = useState<string[]>(
    quote_builder.serviceChips[0] ? [quote_builder.serviceChips[0]] : []
  );
  const [selectedTimeline, setSelectedTimeline] = useState<string>(
    quote_builder.timelineChips[0] || ""
  );
  const [selectedBudget, setSelectedBudget] = useState<string>(
    quote_builder.budgetChips?.[0] || ""
  );
  const [quoteName, setQuoteName] = useState("");
  const [quotePhone, setQuotePhone] = useState("");
  const [quoteEmail, setQuoteEmail] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [quoteSending, setQuoteSending] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const toggleServiceChip = (chip: string) => {
    setSelectedServices((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
  };

  const renderHighlightedHeadline = () => {
    const hl = hero.headline || "";
    const phrase = hero.highlightText || "";
    if (!phrase || !hl.includes(phrase)) return hl;
    const parts = hl.split(phrase);
    return (
      <>
        {parts[0]}
        <span className="text-royal">{phrase}</span>
        {parts.slice(1).join(phrase)}
      </>
    );
  };

  const waDigits = (profile.whatsappNumber || "").replace(/[^\d]/g, "");
  const defaultWaHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        profile.whatsappDefaultMessage || "Hi Anshu, I'd like to start a project."
      )}`
    : "/contact";

  const scopeMessage = `Hi ${profile.founderName}, here is my project scope:\nServices: ${
    selectedServices.join(", ") || "Custom Project"
  }\nTimeline: ${selectedTimeline || "Flexible"}${
    selectedBudget ? `\nScope Tier: ${selectedBudget}` : ""
  }${quoteName ? `\nName: ${quoteName}` : ""}${
    quotePhone ? `\nPhone: ${quotePhone}` : ""
  }${quoteNotes ? `\nNotes: ${quoteNotes}` : ""}`;
  const waScopeHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(scopeMessage)}`
    : "/contact";

  const handleQuoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setQuoteSuccess(null);
    setQuoteError(null);

    if (!quoteName.trim() || !quoteEmail.trim()) {
      setQuoteError("Please enter your name and email address.");
      return;
    }

    setQuoteSending(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "quote",
          name: quoteName.trim(),
          email: quoteEmail.trim(),
          phone: quotePhone.trim(),
          service: selectedServices.join(", ") || "Custom Scope",
          timeline: [selectedTimeline, selectedBudget].filter(Boolean).join(" • "),
          subject: "Homepage Project Quote Builder",
          message:
            quoteNotes.trim() ||
            `Requested scope: ${selectedServices.join(", ") || "Custom"} (${
              selectedTimeline || "Flexible timeline"
            }${selectedBudget ? ` — ${selectedBudget}` : ""})`,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setQuoteError(json.error || "Unable to submit quote request.");
      } else {
        setQuoteSuccess(
          json.message || "Project scope received! I'll follow up shortly."
        );
        setQuoteName("");
        setQuoteEmail("");
        setQuotePhone("");
        setQuoteNotes("");
      }
    } catch {
      setQuoteError("Network error submitting quote brief.");
    } finally {
      setQuoteSending(false);
    }
  };

  const renderSection = (sectionCfg: HomeSectionConfig) => {
    switch (sectionCfg.id) {
      case "hero": {
        const isWhatsappSecondary =
          !hero.secondaryCtaHref ||
          hero.secondaryCtaHref === "WHATSAPP_DIRECT" ||
          hero.secondaryCtaHref.includes("wa.me");

        return (
          <section className="relative pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-22">
            <div className="site-container grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 space-y-6"
              >
                {hero.availabilityText && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-emeraldTag/20 bg-sage/95 px-3.5 py-1.5 text-xs font-semibold text-navy shadow-ceramic">
                    {hero.showAvailabilityDot && (
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emeraldTag-live opacity-60" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emeraldTag-live" />
                      </span>
                    )}
                    <span>{hero.availabilityText}</span>
                  </div>
                )}

                <h1 className="font-display text-5xl font-extrabold tracking-[-0.035em] leading-[1.04] text-navy lg:text-[4.25rem]">
                  {renderHighlightedHeadline()}
                </h1>

                {hero.subheadline && (
                  <p className="max-w-md text-base leading-relaxed text-ink">
                    {hero.subheadline}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  {hero.primaryCtaLabel && (
                    <Link
                      href={hero.primaryCtaHref || "/contact"}
                      className="ac-btn-primary"
                    >
                      {hero.primaryCtaLabel}
                    </Link>
                  )}

                  {hero.secondaryCtaLabel &&
                    (isWhatsappSecondary ? (
                      waDigits ? (
                        <a
                          href={defaultWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ac-btn-whatsapp"
                        >
                          <WhatsAppSvg className="h-4 w-4" />
                          {hero.secondaryCtaLabel}
                        </a>
                      ) : (
                        <Link href="/contact" className="ac-btn-whatsapp">
                          <WhatsAppSvg className="h-4 w-4" />
                          {hero.secondaryCtaLabel}
                        </Link>
                      )
                    ) : (
                      <Link
                        href={hero.secondaryCtaHref}
                        className="ac-btn-secondary"
                      >
                        {hero.secondaryCtaLabel}
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    ))}
                </div>

                {hero.trustLine && (
                  <p className="text-xs font-medium text-steel pt-1">
                    {hero.trustLine}
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <HeroGlassSlab
                  desktopPreviewUrl={hero.desktopPreviewUrl}
                  mobilePreviewUrl={hero.mobilePreviewUrl}
                  previewMode={hero.previewMode}
                  previewFallbackImage={hero.previewFallbackImage}
                  brandName={profile.brandName}
                  headline={hero.headline}
                  enabled={layout_config.hero3dSlabEnabled}
                />
              </motion.div>
            </div>
          </section>
        );
      }

      case "websites": {
        if (featuredProjects.length === 0 && layout_config.hideEmptySections) {
          return null;
        }
        const staggered = sectionCfg.variant !== "clean-grid";
        return (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-10 sm:space-y-12">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  {hero.websitesEyebrow && (
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">
                      {hero.websitesEyebrow}
                    </p>
                  )}
                  <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                    {hero.websitesTitle}
                  </h2>
                  {hero.websitesSubtitle && (
                    <p className="mt-2 text-sm sm:text-base text-ink">
                      {hero.websitesSubtitle}
                    </p>
                  )}
                </div>

                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline shrink-0"
                >
                  View All Websites
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {featuredProjects.length > 0 ? (
                <div
                  className={`grid grid-cols-1 gap-10 ${
                    featuredProjects.length === 1
                      ? "max-w-3xl"
                      : staggered
                        ? "lg:grid-cols-2 lg:gap-12 lg:items-start"
                        : "md:grid-cols-2 lg:grid-cols-3"
                  }`}
                >
                  {featuredProjects.map((project, idx) => (
                    <WebsiteShowcaseCard
                      key={project.id}
                      project={project}
                      index={idx}
                      visitLabel={hero.visitLiveLabel}
                      buildSimilarLabel={hero.buildSimilarLabel}
                      staggered={staggered && featuredProjects.length >= 2}
                      layout={staggered ? "unboxed-exhibition" : "card"}
                    />
                  ))}
                </div>
              ) : (
                <div className="ac-glass p-10 text-center">
                  <p className="font-display text-lg font-bold text-navy">
                    No published website case studies yet.
                  </p>
                  <p className="mt-1.5 text-sm text-ink">
                    Publish real website projects from the studio console to showcase them here.
                  </p>
                </div>
              )}
            </div>
          </section>
        );
      }

      case "apks": {
        if (apks.length === 0 && layout_config.hideEmptySections) {
          return null;
        }
        const asymmetric = sectionCfg.variant !== "clean-grid";
        return (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-10">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  {hero.apksEyebrow && (
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">
                      {hero.apksEyebrow}
                    </p>
                  )}
                  <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                    {hero.apksTitle}
                  </h2>
                  {hero.apksSubtitle && (
                    <p className="mt-2 text-sm sm:text-base text-ink">
                      {hero.apksSubtitle}
                    </p>
                  )}
                </div>

                <Link
                  href="/apps"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline shrink-0"
                >
                  Open Full Vault
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {apks.length > 0 ? (
                asymmetric && spotlightApk ? (
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                    {/* Left 50%: Large Frosted Featured APK Card (ZERO star ratings) */}
                    <article className="lg:col-span-6 rounded-3xl bg-ceramic/86 backdrop-blur-md border border-ceramic/80 ring-1 ring-navy/10 shadow-ceramicLg p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-4">
                          <Link href={`/apps/${spotlightApk.slug}`} className="shrink-0">
                            <AppIcon
                              name={spotlightApk.name}
                              iconUrl={spotlightApk.icon_url}
                              category={spotlightApk.category}
                              size="md"
                            />
                          </Link>
                          <div className="min-w-0">
                            <h3 className="font-display text-2xl font-extrabold text-navy truncate">
                              <Link
                                href={`/apps/${spotlightApk.slug}`}
                                className="hover:text-royal transition"
                              >
                                {spotlightApk.name}
                              </Link>
                            </h3>
                            <p className="mt-1 text-xs font-medium text-steel">
                              {spotlightApk.category} &bull; v{spotlightApk.version} &bull;{" "}
                              {spotlightApk.size_formatted}
                            </p>
                          </div>
                        </div>

                        <p className="mt-5 text-sm leading-relaxed text-ink">
                          {spotlightApk.description || spotlightApk.tagline}
                        </p>

                        {spotlightApk.features.length > 0 && (
                          <ul className="mt-5 space-y-2 border-t border-hairline pt-4">
                            {spotlightApk.features.slice(0, 3).map((feat) => (
                              <li
                                key={feat}
                                className="flex items-start gap-2 text-xs sm:text-sm text-navy font-medium"
                              >
                                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emeraldTag" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-7 pt-2">
                        <a
                          href={`/api/download/${spotlightApk.slug}`}
                          className="ac-btn-primary w-full sm:w-auto justify-center"
                        >
                          <Download className="h-4 w-4" />
                          {hero.downloadApkLabel || "Download APK"}
                        </a>
                      </div>
                    </article>

                    {/* Right 50%: Compact Horizontal Ceramic Rows */}
                    <div className="lg:col-span-6 space-y-4">
                      {secondaryApks.length > 0 ? (
                        secondaryApks.map((apk) => (
                          <AppCard
                            key={apk.id}
                            app={apk}
                            downloadLabel={hero.downloadApkLabel}
                            detailsLabel={hero.detailsLabel}
                            compact
                            hideRating
                          />
                        ))
                      ) : (
                        <div className="rounded-2xl bg-ceramic/86 backdrop-blur-md border border-ceramic/80 ring-1 ring-navy/10 shadow-ceramic p-7 flex flex-col justify-center space-y-3">
                          <StudioLightIcon name="Smartphone" accent="blue" size="md" />
                          <h3 className="font-display text-lg font-bold text-navy">
                            Clean Direct Releases
                          </h3>
                          <p className="text-sm text-ink">
                            Additional native Android packages published from the studio appear automatically here.
                          </p>
                          <Link
                            href="/apps"
                            className="inline-flex items-center gap-1 text-xs font-bold text-royal hover:underline"
                          >
                            Browse APK Vault <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {apks.slice(0, 3).map((apk) => (
                      <AppCard
                        key={apk.id}
                        app={apk}
                        downloadLabel={hero.downloadApkLabel}
                        detailsLabel={hero.detailsLabel}
                        hideRating
                      />
                    ))}
                  </div>
                )
              ) : (
                <div className="ac-glass p-10 text-center">
                  <p className="font-display text-lg font-bold text-navy">
                    No Android APKs published yet.
                  </p>
                  <p className="mt-1.5 text-sm text-ink">
                    Publish verified APK releases via /hackertrac to enable direct downloads.
                  </p>
                </div>
              )}
            </div>
          </section>
        );
      }

      case "services": {
        if ((services.items || []).length === 0 && layout_config.hideEmptySections) {
          return null;
        }
        return (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-10">
              <div className="max-w-2xl">
                {hero.servicesEyebrow && (
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">
                    {hero.servicesEyebrow}
                  </p>
                )}
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                  {hero.servicesTitle}
                </h2>
                {hero.servicesSubtitle && (
                  <p className="mt-2 text-sm sm:text-base text-ink">
                    {hero.servicesSubtitle}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {services.items.map((item) => {
                  const badgeStyle = getAccentStyles(item.accent);
                  return (
                    <article
                      key={item.id}
                      className="ac-glass ac-glass-hover flex flex-col justify-between p-6 sm:p-7"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <StudioLightIcon
                            name={item.icon}
                            accent={item.accent}
                            size="md"
                          />
                          <span
                            style={{
                              backgroundColor: badgeStyle.badgeBg,
                              color: badgeStyle.badgeText,
                            }}
                            className="rounded-full px-3 py-1 text-[11px] font-bold"
                          >
                            {item.badge}
                          </span>
                        </div>

                        <h3 className="mt-5 font-display text-xl font-bold text-navy">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-ink">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-hairline pt-3">
                        <Link
                          href={`/contact?service=${encodeURIComponent(item.title)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-royal hover:underline"
                        >
                          Request {item.badge}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }

      case "mainpuri_seo":
        return (
          <section className="py-12 sm:py-16">
            <div className="site-container">
              <div className="ac-glass p-7 sm:p-10">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <StudioLightIcon name="MapPin" accent="green" size="sm" />
                      <span className="text-xs font-bold uppercase tracking-wider text-emeraldTag">
                        {mainpuri_seo.eyebrow}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-navy">
                      {mainpuri_seo.homeTitle}
                    </h2>

                    <p className="text-sm sm:text-base leading-relaxed text-ink max-w-2xl">
                      {mainpuri_seo.homeDescription}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end justify-center">
                    <Link
                      href="/website-developer-in-mainpuri"
                      className="ac-btn-primary w-full sm:w-auto justify-center"
                    >
                      {mainpuri_seo.homeCtaLabel || "Explore Mainpuri Services"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "quote_builder":
      case "quote_studio" as HomeSectionConfig["id"]:
        return (
          <section id="quote-builder" className="py-14 sm:py-22">
            <div className="site-container grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left Column (5 cols): 03 — START YOUR PROJECT + Mainpuri SEO + 2+1 WebP Trust Items */}
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">
                  {quote_builder.eyebrow || "03 — START YOUR PROJECT"}
                </p>

                <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                  {mainpuri_seo.homeTitle ||
                    "Website Developer in Mainpuri & Across India"}
                </h2>

                <p className="text-sm sm:text-base leading-relaxed text-ink">
                  {mainpuri_seo.homeDescription}
                </p>

                {/* 3 Studio Light .webp Trust Items cleanly in 2 rows (2 on row 1, 1 on row 2) directly on canvas */}
                {mainpuri_seo.trustBadges.length > 0 && (
                  <div className="grid grid-cols-2 gap-x-5 gap-y-4 pt-2 max-w-md">
                    {mainpuri_seo.trustBadges.slice(0, 3).map((badge, idx) => {
                      const cfg = TRUST_ICON_CONFIG[idx % TRUST_ICON_CONFIG.length];
                      return (
                        <div key={badge} className="flex items-center gap-3">
                          <TrustBadgeWebpTile
                            src={cfg.src}
                            alt={badge}
                            fallbackIcon={cfg.icon}
                            accent={cfg.accent}
                          />
                          <span className="text-sm font-bold text-navy leading-snug">
                            {badge}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-1">
                  <Link
                    href="/website-developer-in-mainpuri"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-royal hover:underline"
                  >
                    {mainpuri_seo.homeCtaLabel || "Explore Mainpuri Services"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right Column (7 cols): Single Frosted Ceramic-Glass Quote Builder Card */}
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleQuoteSubmit}
                  className="rounded-3xl bg-ceramic/86 backdrop-blur-md border border-ceramic/80 ring-1 ring-navy/10 shadow-ceramicLg p-6 sm:p-8 space-y-5"
                >
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-navy">
                      {quote_builder.title || "Project Quote Builder"}
                    </h3>
                    {quote_builder.subtitle && (
                      <p className="mt-1 text-xs sm:text-sm text-ink">
                        {quote_builder.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Row 1: Selectable Service Chips */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                      Service Type
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {quote_builder.serviceChips.map((chip) => {
                        const active = selectedServices.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => toggleServiceChip(chip)}
                            aria-pressed={active}
                            className={`rounded-full border px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                              active
                                ? "border-royal bg-royal-soft text-royal ring-2 ring-royal/30"
                                : "border-hairline bg-ceramic/90 text-navy hover:border-royal/40"
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Row 2: Selectable Timeline Chips */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                      Target Timeline
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {quote_builder.timelineChips.map((chip) => {
                        const active = selectedTimeline === chip;
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => setSelectedTimeline(chip)}
                            aria-pressed={active}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                              active
                                ? "border-royal bg-royal-soft text-royal ring-2 ring-royal/30"
                                : "border-hairline bg-ceramic/90 text-navy hover:border-royal/40"
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Row 3: Selectable Scope / Budget Tier Chips */}
                  {quote_builder.budgetChips && quote_builder.budgetChips.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                        Project Tier
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {quote_builder.budgetChips.map((chip) => {
                          const active = selectedBudget === chip;
                          return (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => setSelectedBudget(chip)}
                              aria-pressed={active}
                              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                                active
                                  ? "border-royal bg-royal-soft text-royal ring-2 ring-royal/30"
                                  : "border-hairline bg-ceramic/90 text-navy hover:border-royal/40"
                              }`}
                            >
                              {chip}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {quoteSuccess && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-emeraldTag/25 bg-emeraldTag-soft p-3.5 text-sm font-medium text-emeraldTag">
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{quoteSuccess}</span>
                    </div>
                  )}

                  {quoteError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-crimsonTag/25 bg-crimsonTag-soft p-3.5 text-sm font-medium text-crimsonTag">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{quoteError}</span>
                    </div>
                  )}

                  {/* Compact 3-Column Inline Input Row */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-1">
                    <input
                      type="text"
                      required
                      aria-label="Your Name"
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      placeholder="Your Name *"
                      className="ac-input text-sm"
                    />
                    <input
                      type="tel"
                      aria-label="Your Phone or WhatsApp"
                      value={quotePhone}
                      onChange={(e) => setQuotePhone(e.target.value)}
                      placeholder="Your Phone / WhatsApp"
                      className="ac-input text-sm"
                    />
                    <input
                      type="email"
                      required
                      aria-label="Your Email"
                      value={quoteEmail}
                      onChange={(e) => setQuoteEmail(e.target.value)}
                      placeholder="Your Email *"
                      className="ac-input text-sm"
                    />
                  </div>

                  {/* Clean Optional Brief Notes Field */}
                  <input
                    type="text"
                    aria-label="Brief Project Notes"
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    placeholder="Optional notes (pages, features, or reference goals)..."
                    className="ac-input text-sm"
                  />

                  {/* Full-Width 2-Button Footer */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
                    <button
                      type="submit"
                      disabled={quoteSending}
                      className="ac-btn-primary w-full justify-center disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {quoteSending
                        ? "Sending Scope..."
                        : quote_builder.submitLabel || "Send Project Scope"}
                    </button>

                    {quote_builder.enableWhatsappButton &&
                      (waDigits ? (
                        <a
                          href={waScopeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ac-btn-whatsapp w-full justify-center"
                        >
                          <WhatsAppSvg className="h-4 w-4" />
                          {quote_builder.whatsappButtonLabel || "Discuss on WhatsApp"}
                        </a>
                      ) : (
                        <Link
                          href="/contact"
                          className="ac-btn-whatsapp w-full justify-center"
                        >
                          <WhatsAppSvg className="h-4 w-4" />
                          {quote_builder.whatsappButtonLabel || "Discuss on WhatsApp"}
                        </Link>
                      ))}
                  </div>
                </form>
              </div>
            </div>
          </section>
        );

      case "reviews": {
        if (reviews.length === 0) {
          return null;
        }
        return (
          <section className="py-14 sm:py-20">
            <div className="site-container space-y-8">
              <div className="max-w-2xl">
                {hero.reviewsEyebrow && (
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-steel">
                    {hero.reviewsEyebrow}
                  </p>
                )}
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                  {hero.reviewsTitle || "Verified User Reviews"}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {reviews.slice(0, 6).map((review) => (
                  <article
                    key={review.id}
                    className="ac-glass p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`h-4 w-4 ${
                                starIdx < review.rating
                                  ? "fill-emeraldTag text-emeraldTag"
                                  : "text-hairline"
                              }`}
                            />
                          ))}
                        </div>
                        {review.apk_name && (
                          <Link
                            href={`/apps/${review.apk_slug}`}
                            className="rounded-full border border-hairline bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-ink hover:text-royal"
                          >
                            {review.apk_name}
                          </Link>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-ink">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>

                    <p className="mt-5 border-t border-hairline pt-3 text-xs font-bold text-navy">
                      {review.user_name}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{ path: "/" }}
      backdropEnabled={layout_config.ribbon3dEnabled}
    >
      {orderedSections.map((sec) => (
        <Fragment key={sec.id}>{renderSection(sec)}</Fragment>
      ))}
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<HomePageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
