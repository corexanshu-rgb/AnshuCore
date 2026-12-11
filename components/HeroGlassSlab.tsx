import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, CheckCircle2, Smartphone } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export interface HeroGlassSlabProps {
  desktopPreviewUrl?: string;
  mobilePreviewUrl?: string;
  previewMode?: "live" | "image";
  previewFallbackImage?: string;
  brandName?: string;
  headline?: string;
  enabled?: boolean;
}

function SmartCornerIcon({
  basePath,
  className,
}: {
  basePath: string;
  className: string;
}) {
  const [extIdx, setExtIdx] = useState(0);
  const candidates = [`${basePath}.webp`, `${basePath}.png`];
  if (extIdx >= candidates.length) return null;

  return (
    <img
      src={candidates[extIdx]}
      alt=""
      aria-hidden="true"
      draggable={false}
      onError={() => setExtIdx((i) => i + 1)}
      className={className}
    />
  );
}

function buildEmbedSafeUrl(rawUrl: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return "";

  const isRelative = trimmed.startsWith("/");
  const isHttp = /^https?:\/\//i.test(trimmed);
  if (!isRelative && !isHttp) return "";

  try {
    const base =
      typeof window !== "undefined" ? window.location.origin : "https://anshucore.in";
    const parsed = new URL(trimmed, base);
    const currentHost =
      typeof window !== "undefined" ? window.location.hostname : "anshucore.in";

    const isSelfOrigin =
      isRelative ||
      parsed.hostname === currentHost ||
      parsed.hostname.endsWith("anshucore.in");

    if (isSelfOrigin) {
      parsed.searchParams.set("preview_embed", "1");
    }
    return isRelative ? `${parsed.pathname}${parsed.search}` : parsed.toString();
  } catch {
    return trimmed;
  }
}

function extractDisplayDomain(rawUrl: string, fallback = "anshucore.in"): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/")) return fallback;
  return trimmed.replace(/^https?:\/\//i, "").replace(/\/.*$/, "") || fallback;
}

function HighCraftDesktopShowcase({
  brandName,
  headline,
  fallbackImage,
}: {
  brandName: string;
  headline: string;
  fallbackImage?: string;
}) {
  const cleanImg = (fallbackImage || "").trim();
  if (cleanImg) {
    const isNextSafe =
      cleanImg.startsWith("/") || cleanImg.includes(".supabase.co");
    return isNextSafe ? (
      <Image
        src={cleanImg}
        alt={`${brandName} Desktop Preview`}
        fill
        sizes="(max-width: 768px) 100vw, 520px"
        className="object-cover object-top"
      />
    ) : (
      <img
        src={cleanImg}
        alt={`${brandName} Desktop Preview`}
        className="h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <div className="h-full w-full bg-porcelain/95 p-4 sm:p-5 flex flex-col justify-between ac-grid-hairline">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-ceramic px-3 py-1 shadow-ceramic">
          <BrandLogo size={20} />
          <span className="font-display text-xs font-extrabold text-navy">
            {brandName}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldTag-soft px-2.5 py-1 text-[10px] font-bold text-emeraldTag">
          <span className="h-1.5 w-1.5 rounded-full bg-emeraldTag-live" />
          Live Craft
        </span>
      </div>

      <div className="grid grid-cols-12 gap-3 items-stretch my-auto py-2">
        <div className="col-span-7 rounded-2xl border border-hairline bg-ceramic/95 p-3.5 sm:p-4 shadow-ceramic flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-royal">
              Production Web Stack
            </p>
            <h3 className="mt-1 font-display text-sm sm:text-base font-extrabold text-navy leading-snug line-clamp-2">
              {headline}
            </h3>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-royal px-3 py-1 text-[10px] font-semibold text-paper shadow-blueGlow">
              Start a Project
            </span>
            <span className="inline-flex items-center rounded-full bg-emeraldTag-wa px-3 py-1 text-[10px] font-semibold text-paper">
              WhatsApp Direct
            </span>
          </div>
        </div>

        <div className="col-span-5 rounded-2xl border border-hairline bg-mist/90 p-3.5 flex flex-col justify-between">
          <p className="text-[10px] font-bold uppercase tracking-wider text-navy">
            Core Stack
          </p>
          <ul className="space-y-1.5 text-[10px] sm:text-[11px] font-semibold text-navy">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3 w-3 text-emeraldTag shrink-0" />
              Next.js 15 TypeScript
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3 w-3 text-royal shrink-0" />
              Supabase Postgres
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3 w-3 text-roseTag shrink-0" />
              Android APKs
            </li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-[10px] font-bold text-navy">
        <div className="rounded-xl border border-hairline bg-ceramic/90 px-2.5 py-1.5">
          Fast SEO
        </div>
        <div className="rounded-xl border border-hairline bg-sage/90 px-2.5 py-1.5">
          All-Light UI
        </div>
        <div className="rounded-xl border border-hairline bg-roseTag-soft/90 px-2.5 py-1.5">
          Direct Support
        </div>
      </div>
    </div>
  );
}

function HighCraftMobileShowcase({
  brandName,
  fallbackImage,
}: {
  brandName: string;
  fallbackImage?: string;
}) {
  const cleanImg = (fallbackImage || "").trim();
  if (cleanImg) {
    const isNextSafe =
      cleanImg.startsWith("/") || cleanImg.includes(".supabase.co");
    return isNextSafe ? (
      <Image
        src={cleanImg}
        alt={`${brandName} Mobile Preview`}
        fill
        sizes="160px"
        className="object-cover object-top"
      />
    ) : (
      <img
        src={cleanImg}
        alt={`${brandName} Mobile Preview`}
        className="h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <div className="h-full w-full bg-porcelain p-2.5 flex flex-col justify-between">
      <div className="flex items-center justify-between pt-2">
        <span className="inline-flex items-center gap-1 text-[9px] font-extrabold text-navy">
          <BrandLogo size={14} />
          {brandName}
        </span>
        <span className="h-2 w-2 rounded-full bg-emeraldTag-live" />
      </div>

      <div className="rounded-xl border border-hairline bg-ceramic p-2.5 shadow-ceramic space-y-1.5">
        <span className="inline-flex items-center gap-1 text-[8px] font-bold uppercase tracking-wider text-royal">
          <Smartphone className="h-2.5 w-2.5" />
          Mobile Ready
        </span>
        <p className="font-display text-[11px] font-extrabold text-navy leading-tight">
          Responsive Web &amp; Direct APK
        </p>
        <span className="block rounded-full bg-royal py-1 text-center text-[8px] font-bold text-paper">
          Explore Live
        </span>
      </div>

      <div className="rounded-xl border border-hairline bg-sage/90 p-2 space-y-1">
        <p className="text-[8px] font-bold text-emeraldTag">WhatsApp Support</p>
        <p className="text-[8px] font-medium text-navy leading-snug">
          Fast direct collaboration across India.
        </p>
      </div>
    </div>
  );
}

/**
 * Liquid-Glass Live Website Showcase (Desktop 1280px CSS-Scaled Browser Frame +
 * Overlapping Android 390px Mobile Frame + Floating Studio Light Edge Icons).
 */
export default function HeroGlassSlab({
  desktopPreviewUrl = "",
  mobilePreviewUrl = "",
  previewMode = "live",
  previewFallbackImage = "",
  brandName = "AnshuCore",
  headline = "Bespoke Websites & Android APKs",
  enabled = true,
}: HeroGlassSlabProps) {
  const router = useRouter();
  const isNestedEmbed = router.query?.preview_embed === "1";

  const stageRef = useRef<HTMLDivElement | null>(null);
  const desktopViewportRef = useRef<HTMLDivElement | null>(null);
  const phoneViewportRef = useRef<HTMLDivElement | null>(null);

  const [desktopScale, setDesktopScale] = useState(0.36);
  const [phoneScale, setPhoneScale] = useState(0.34);
  const [desktopLoaded, setDesktopLoaded] = useState(false);
  const [desktopFailed, setDesktopFailed] = useState(false);
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [phoneFailed, setPhoneFailed] = useState(false);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const motionEnabled = enabled && !prefersReducedMotion;

  const effectiveDesktopRaw = (desktopPreviewUrl || "").trim();
  const effectiveMobileRaw = (mobilePreviewUrl || "").trim() || effectiveDesktopRaw;

  const desktopIframeSrc = useMemo(
    () =>
      !isNestedEmbed && previewMode === "live" && effectiveDesktopRaw
        ? buildEmbedSafeUrl(effectiveDesktopRaw)
        : "",
    [isNestedEmbed, previewMode, effectiveDesktopRaw]
  );

  const phoneIframeSrc = useMemo(
    () =>
      !isNestedEmbed && previewMode === "live" && effectiveMobileRaw
        ? buildEmbedSafeUrl(effectiveMobileRaw)
        : "",
    [isNestedEmbed, previewMode, effectiveMobileRaw]
  );

  // Reset iframe states cleanly when URL changes
  useEffect(() => {
    setDesktopLoaded(false);
    setDesktopFailed(false);
    if (!desktopIframeSrc) return;
    const timer = window.setTimeout(() => {
      setDesktopLoaded((loaded) => {
        if (!loaded) setDesktopFailed(true);
        return loaded;
      });
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [desktopIframeSrc]);

  useEffect(() => {
    setPhoneLoaded(false);
    setPhoneFailed(false);
    if (!phoneIframeSrc) return;
    const timer = window.setTimeout(() => {
      setPhoneLoaded((loaded) => {
        if (!loaded) setPhoneFailed(true);
        return loaded;
      });
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [phoneIframeSrc]);

  // Dynamic ResizeObserver CSS Scaling (Desktop 1280px, Mobile 390px)
  useEffect(() => {
    const observers: ResizeObserver[] = [];

    if (desktopViewportRef.current) {
      const ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width;
        if (w && w > 0) setDesktopScale(w / 1280);
      });
      ro.observe(desktopViewportRef.current);
      observers.push(ro);
    }

    if (phoneViewportRef.current) {
      const ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width;
        if (w && w > 0) setPhoneScale(w / 390);
      });
      ro.observe(phoneViewportRef.current);
      observers.push(ro);
    }

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const { scrollY } = useScroll();
  const scrollParallaxY = useTransform(
    scrollY,
    [0, 700],
    [0, motionEnabled ? -26 : 0]
  );
  const phoneParallaxY = useTransform(
    scrollY,
    [0, 700],
    [0, motionEnabled ? -14 : 0]
  );

  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);

  const rotateY = useSpring(
    useTransform(rawPointerX, [-0.5, 0.5], motionEnabled ? [-7, 7] : [0, 0]),
    { stiffness: 170, damping: 24, mass: 0.6 }
  );
  const rotateX = useSpring(
    useTransform(rawPointerY, [-0.5, 0.5], motionEnabled ? [5, -5] : [0, 0]),
    { stiffness: 170, damping: 24, mass: 0.6 }
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!motionEnabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawPointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawPointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    rawPointerX.set(0);
    rawPointerY.set(0);
  };

  const displayDomain = extractDisplayDomain(effectiveDesktopRaw, "anshucore.in");
  const openLiveHref = effectiveDesktopRaw || "";

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1150 }}
      className="relative flex w-full items-center justify-center py-6 sm:py-8 overflow-visible"
    >
      {/* Ambient Daylight Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 inset-y-10 -z-10 rounded-full bg-gradient-to-tr from-mist/85 via-ceramic/65 to-sage/75 blur-2xl"
      />

      <motion.div
        style={{
          y: scrollParallaxY,
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="group relative w-full max-w-[510px] rotate-[3deg] sm:rotate-[4deg] md:rotate-[6deg] transition-transform duration-300"
      >
        {/* 3 Floating Studio Light / Crystal Bezel Icons Around Frame */}
        <motion.div
          animate={motionEnabled ? { y: [0, -7, 0], rotate: [-4, 4, -4] } : undefined}
          transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-5 -left-3 sm:-left-6 z-30 w-12 h-12 sm:w-14 sm:h-14"
        >
          <SmartCornerIcon
            basePath="/icons-3d/web-code"
            className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(23,37,59,0.16)]"
          />
        </motion.div>

        <motion.div
          animate={motionEnabled ? { y: [0, 8, 0], rotate: [4, -4, 4] } : undefined}
          transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-5 -right-2 sm:-right-5 z-30 w-12 h-12 sm:w-14 sm:h-14"
        >
          <SmartCornerIcon
            basePath="/icons-3d/glass-cube"
            className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(23,37,59,0.16)]"
          />
        </motion.div>

        <motion.div
          animate={motionEnabled ? { y: [0, -6, 0], rotate: [-3, 5, -3] } : undefined}
          transition={{ duration: 6.0, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-5 -left-2 sm:-left-5 z-30 w-12 h-12 sm:w-14 sm:h-14"
        >
          <SmartCornerIcon
            basePath="/icons-3d/apk-download"
            className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(23,37,59,0.16)]"
          />
        </motion.div>

        {/* Main Tilted Frosted Crystal-Glass Desktop Browser Frame */}
        <div className="rounded-[24px] bg-ceramic/78 backdrop-blur-xl border-[5px] border-ceramic/85 ring-1 ring-navy/10 shadow-[0_24px_60px_rgba(23,37,59,0.12)] overflow-hidden">
          {/* Sleek Minimal Browser Top Chrome */}
          <div className="flex items-center justify-between gap-2 border-b border-hairline bg-ceramic/85 px-4 py-2.5">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-crimsonTag/75" />
              <span className="h-2.5 w-2.5 rounded-full bg-royal/75" />
              <span className="h-2.5 w-2.5 rounded-full bg-emeraldTag/75" />
            </div>

            <div className="rounded-full border border-hairline bg-mist/75 px-3 py-0.5 text-[11px] font-semibold text-navy truncate max-w-[200px]">
              {displayDomain}
            </div>

            {openLiveHref ? (
              <a
                href={openLiveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-ceramic px-2.5 py-0.5 text-[10px] font-bold text-royal opacity-80 group-hover:opacity-100 hover:border-royal transition shrink-0"
              >
                Live Preview
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emeraldTag-soft px-2 py-0.5 text-[10px] font-bold text-emeraldTag shrink-0">
                Ready
              </span>
            )}
          </div>

          {/* Responsive Scaled 1280x800 Viewport Container */}
          <div
            ref={desktopViewportRef}
            className="relative aspect-[16/10] w-full overflow-hidden bg-porcelain"
          >
            {/* Smart High-Craft Fallback Always Rendered Cleanly Behind Live Iframe */}
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                desktopIframeSrc && desktopLoaded && !desktopFailed
                  ? "opacity-0 pointer-events-none"
                  : "opacity-100"
              }`}
            >
              <HighCraftDesktopShowcase
                brandName={brandName}
                headline={headline}
                fallbackImage={previewFallbackImage}
              />
            </div>

            {desktopIframeSrc && !desktopFailed && (
              <iframe
                src={desktopIframeSrc}
                title={`${brandName} Desktop Live Website Preview`}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => setDesktopLoaded(true)}
                onError={() => setDesktopFailed(true)}
                style={{
                  width: "1280px",
                  height: "800px",
                  transform: `scale(${desktopScale})`,
                  transformOrigin: "top left",
                }}
                className={`pointer-events-none absolute top-0 left-0 border-0 transition-opacity duration-300 ${
                  desktopLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
          </div>
        </div>

        {/* Overlapping Android Mobile Phone Frame at Bottom-Right */}
        <motion.div
          style={{
            y: phoneParallaxY,
            transform: "translateZ(34px)",
          }}
          className="absolute -bottom-6 right-1 sm:-right-4 z-20 w-[134px] sm:w-[152px] -rotate-[5deg] rounded-[26px] border-[4px] border-[#1E2E4A]/90 bg-ceramic shadow-[0_20px_45px_rgba(23,37,59,0.18)] overflow-hidden"
        >
          {/* Subtle Top Speaker Pill */}
          <div className="flex justify-center pt-2 pb-1 bg-ceramic">
            <span className="h-1.5 w-10 rounded-full bg-[#1E2E4A]/25" />
          </div>

          {/* Scaled 390x844 Mobile Viewport Container */}
          <div
            ref={phoneViewportRef}
            className="relative aspect-[390/760] w-full overflow-hidden bg-porcelain rounded-b-[20px]"
          >
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                phoneIframeSrc && phoneLoaded && !phoneFailed
                  ? "opacity-0 pointer-events-none"
                  : "opacity-100"
              }`}
            >
              <HighCraftMobileShowcase
                brandName={brandName}
                fallbackImage={previewFallbackImage}
              />
            </div>

            {phoneIframeSrc && !phoneFailed && (
              <iframe
                src={phoneIframeSrc}
                title={`${brandName} Mobile Live Website Preview`}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => setPhoneLoaded(true)}
                onError={() => setPhoneFailed(true)}
                style={{
                  width: "390px",
                  height: "844px",
                  transform: `scale(${phoneScale})`,
                  transformOrigin: "top left",
                }}
                className={`pointer-events-none absolute top-0 left-0 border-0 transition-opacity duration-300 ${
                  phoneLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
