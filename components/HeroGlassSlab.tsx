import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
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
import { extractDisplayDomain, normalizePreviewUrl } from "@/lib/url";

export interface HeroGlassSlabProps {
  desktopPreviewUrl?: string;
  mobilePreviewUrl?: string;
  previewMode?: "live" | "image";
  previewFallbackImage?: string;
  brandName?: string;
  headline?: string;
  enabled?: boolean;
}

function buildEmbedSafeUrl(rawUrl: string): string {
  const normalized = normalizePreviewUrl(rawUrl);
  if (!normalized) return "";

  const isRelative = normalized.startsWith("/");

  try {
    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://anshucore.in";
    const parsed = new URL(normalized, base);
    const currentHost =
      typeof window !== "undefined"
        ? window.location.hostname
        : "anshucore.in";

    const isSelfOrigin =
      isRelative ||
      parsed.hostname === currentHost ||
      parsed.hostname.endsWith("anshucore.in");

    if (isSelfOrigin) {
      parsed.searchParams.set("preview_embed", "1");
    }
    return isRelative
      ? `${parsed.pathname}${parsed.search}`
      : parsed.toString();
  } catch {
    return normalized;
  }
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
        <div className="col-span-7 rounded-2xl border border-hairline bg-ceramic/95 p-3 sm:p-4 shadow-ceramic flex flex-col justify-between">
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

        <div className="col-span-5 rounded-2xl border border-hairline bg-mist/90 p-3 flex flex-col justify-between">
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
    <div className="h-full w-full bg-porcelain p-2.5 pt-6 flex flex-col justify-between">
      <div className="flex items-center justify-between pt-1">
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

function ScaledViewportScreen({
  viewportRef,
  viewportClassName,
  viewportStyle,
  targetWidth,
  targetHeight,
  scale,
  iframeSrc,
  iframeLoaded,
  iframeFailed,
  onLoad,
  onError,
  title,
  fallback,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
  viewportClassName: string;
  viewportStyle?: CSSProperties;
  targetWidth: number;
  targetHeight: number;
  scale: number;
  iframeSrc: string;
  iframeLoaded: boolean;
  iframeFailed: boolean;
  onLoad: () => void;
  onError: () => void;
  title: string;
  fallback: ReactNode;
}) {
  return (
    <div ref={viewportRef} style={viewportStyle} className={viewportClassName}>
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          iframeSrc && iframeLoaded && !iframeFailed
            ? "opacity-0 pointer-events-none"
            : "opacity-100"
        }`}
      >
        {fallback}
      </div>

      {iframeSrc && !iframeFailed && (
        <iframe
          src={iframeSrc}
          title={title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={onLoad}
          onError={onError}
          style={{
            width: `${targetWidth}px`,
            height: `${targetHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          className={`pointer-events-none absolute top-0 left-0 border-0 transition-opacity duration-300 ${
            iframeLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

/**
 * Liquid-Glass Live Website Showcase
 * - Real /icons-3d/glass-browser-frame.webp (1280x800 CSS-scaled Desktop screen inside bezel cutout)
 * - Overlapping /icons-3d/iphone-frame.webp (390x844 CSS-scaled Mobile screen inside Dynamic Island cutout)
 * - Clean outer tilt wrappers (never colliding with Framer Motion inline transforms)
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

  const [desktopScale, setDesktopScale] = useState(0.32);
  const [phoneScale, setPhoneScale] = useState(0.24);
  const [desktopLoaded, setDesktopLoaded] = useState(false);
  const [desktopFailed, setDesktopFailed] = useState(false);
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [phoneFailed, setPhoneFailed] = useState(false);
  const [browserFrameFailed, setBrowserFrameFailed] = useState(false);
  const [phoneFrameFailed, setPhoneFrameFailed] = useState(false);
  const [canHoverPointer, setCanHoverPointer] = useState(false);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const motionEnabled = enabled && !prefersReducedMotion;

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHoverPointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const normalizedDesktopUrl = useMemo(
    () => normalizePreviewUrl(desktopPreviewUrl),
    [desktopPreviewUrl]
  );
  const normalizedMobileUrl = useMemo(
    () => normalizePreviewUrl(mobilePreviewUrl) || normalizedDesktopUrl,
    [mobilePreviewUrl, normalizedDesktopUrl]
  );

  const desktopIframeSrc = useMemo(
    () =>
      !isNestedEmbed && previewMode === "live" && normalizedDesktopUrl
        ? buildEmbedSafeUrl(normalizedDesktopUrl)
        : "",
    [isNestedEmbed, previewMode, normalizedDesktopUrl]
  );

  const phoneIframeSrc = useMemo(
    () =>
      !isNestedEmbed && previewMode === "live" && normalizedMobileUrl
        ? buildEmbedSafeUrl(normalizedMobileUrl)
        : "",
    [isNestedEmbed, previewMode, normalizedMobileUrl]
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
  }, [browserFrameFailed, phoneFrameFailed]);

  const { scrollY } = useScroll();
  const scrollParallaxY = useTransform(
    scrollY,
    [0, 700],
    [0, motionEnabled ? -22 : 0]
  );
  const phoneParallaxY = useTransform(
    scrollY,
    [0, 700],
    [0, motionEnabled ? -12 : 0]
  );

  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);

  const rotateY = useSpring(
    useTransform(
      rawPointerX,
      [-0.5, 0.5],
      motionEnabled && canHoverPointer ? [-6, 6] : [0, 0]
    ),
    { stiffness: 160, damping: 24, mass: 0.6 }
  );
  const rotateX = useSpring(
    useTransform(
      rawPointerY,
      [-0.5, 0.5],
      motionEnabled && canHoverPointer ? [4, -4] : [0, 0]
    ),
    { stiffness: 160, damping: 24, mass: 0.6 }
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !motionEnabled ||
      !canHoverPointer ||
      e.pointerType === "touch" ||
      !stageRef.current
    ) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawPointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawPointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    if (!canHoverPointer) return;
    rawPointerX.set(0);
    rawPointerY.set(0);
  };

  const displayDomain = extractDisplayDomain(
    normalizedDesktopUrl,
    "anshucore.in"
  );
  const openLiveHref = normalizedDesktopUrl;

  const desktopFallback = (
    <HighCraftDesktopShowcase
      brandName={brandName}
      headline={headline}
      fallbackImage={previewFallbackImage}
    />
  );

  const mobileFallback = (
    <HighCraftMobileShowcase
      brandName={brandName}
      fallbackImage={previewFallbackImage}
    />
  );

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1150 }}
      className="relative flex w-full items-center justify-center py-4 sm:py-6 overflow-visible"
    >
      {/* Ambient Daylight Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 inset-y-10 -z-10 rounded-full bg-gradient-to-tr from-mist/85 via-ceramic/65 to-sage/75 blur-xl"
      />

      {/* Outer Static Tilt Wrapper (separated from Framer Motion transforms so rotate never collides) */}
      <div className="relative w-full max-w-[540px] rotate-[3deg] sm:rotate-[4deg]">
        <motion.div
          style={
            motionEnabled
              ? {
                  y: scrollParallaxY,
                  rotateX,
                  rotateY,
                  transformStyle: "preserve-3d",
                }
              : undefined
          }
          className="group relative w-full will-change-transform"
        >
          {/* 2 Lightweight Crystal Bezel Corner Icons (safe inward offsets, no drop-shadow filter) */}
          <div className="pointer-events-none absolute top-1 right-2 sm:-top-2 sm:right-0 z-30 w-11 h-11 md:w-14 md:h-14 select-none">
            <Image
              src="/icons-3d/glass-square.webp"
              alt=""
              aria-hidden="true"
              width={56}
              height={56}
              sizes="56px"
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="pointer-events-none absolute bottom-2 left-1 sm:bottom-1 sm:-left-2 z-30 w-11 h-11 md:w-14 md:h-14 select-none">
            <Image
              src="/icons-3d/glass-cube.webp"
              alt=""
              aria-hidden="true"
              width={56}
              height={56}
              sizes="56px"
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>

          {/* Real /icons-3d/glass-browser-frame.webp Showcase Container (4:3 natural aspect ratio) */}
          {!browserFrameFailed ? (
            <div className="relative w-full aspect-[2336/1752]">
              <ScaledViewportScreen
                viewportRef={desktopViewportRef}
                viewportStyle={{
                  top: "18.85%",
                  bottom: "13.4%",
                  left: "10.45%",
                  right: "10.45%",
                }}
                viewportClassName="absolute z-10 overflow-hidden rounded-[8px] sm:rounded-[10px] bg-porcelain"
                targetWidth={1280}
                targetHeight={800}
                scale={desktopScale}
                iframeSrc={desktopIframeSrc}
                iframeLoaded={desktopLoaded}
                iframeFailed={desktopFailed}
                onLoad={() => setDesktopLoaded(true)}
                onError={() => setDesktopFailed(true)}
                title={`${brandName} Desktop Live Website Preview`}
                fallback={desktopFallback}
              />

              {/* Glass Browser Hardware Overlay */}
              <Image
                src="/icons-3d/glass-browser-frame.webp"
                alt=""
                aria-hidden="true"
                width={1000}
                height={750}
                sizes="(max-width: 640px) 100vw, 540px"
                priority
                draggable={false}
                onError={() => setBrowserFrameFailed(true)}
                className="pointer-events-none relative z-20 h-full w-full object-contain select-none"
              />

              {/* Crisp Address Bar Domain Pill + Live Preview Link Embedded in Top Glass Chrome */}
              <div
                style={{
                  top: "10.2%",
                  left: "36%",
                  right: "10.5%",
                }}
                className="absolute z-30 flex items-center justify-end gap-1.5"
              >
                <span className="truncate max-w-[140px] sm:max-w-[190px] rounded-full border border-hairline bg-ceramic/92 px-2.5 py-0.5 text-[10px] font-semibold text-navy shadow-sm">
                  {displayDomain}
                </span>

                {openLiveHref ? (
                  <a
                    href={openLiveHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 rounded-full border border-hairline bg-ceramic/95 px-2.5 py-0.5 text-[10px] font-bold text-royal shadow-sm hover:border-royal transition shrink-0"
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
            </div>
          ) : (
            <div className="rounded-[24px] bg-ceramic/86 backdrop-blur-md border-[5px] border-ceramic/90 ring-1 ring-navy/10 shadow-ceramicLg overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-hairline bg-ceramic/90 px-4 py-2.5">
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
                    className="inline-flex items-center gap-1 rounded-full border border-hairline bg-ceramic px-2.5 py-0.5 text-[10px] font-bold text-royal hover:border-royal transition shrink-0"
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
              <ScaledViewportScreen
                viewportRef={desktopViewportRef}
                viewportClassName="relative aspect-[16/10] w-full overflow-hidden bg-porcelain"
                targetWidth={1280}
                targetHeight={800}
                scale={desktopScale}
                iframeSrc={desktopIframeSrc}
                iframeLoaded={desktopLoaded}
                iframeFailed={desktopFailed}
                onLoad={() => setDesktopLoaded(true)}
                onError={() => setDesktopFailed(true)}
                title={`${brandName} Desktop Live Website Preview`}
                fallback={desktopFallback}
              />
            </div>
          )}

          {/* Overlapping Real iPhone Dynamic Island Showcase at Bottom-Right (safe margins on <360px) */}
          <div className="absolute -bottom-3 right-1 sm:-bottom-4 sm:-right-2 z-30 w-[112px] sm:w-[144px] md:w-[158px] -rotate-[4deg]">
            <motion.div
              style={motionEnabled ? { y: phoneParallaxY } : undefined}
              className="relative w-full will-change-transform"
            >
              {!phoneFrameFailed ? (
                <div className="relative w-full aspect-[1530/2720]">
                  <div
                    style={{
                      top: "7.55%",
                      bottom: "7.55%",
                      left: "16.2%",
                      right: "16.2%",
                    }}
                    className="absolute z-10 flex items-center justify-center overflow-hidden rounded-[14px] sm:rounded-[18px] bg-porcelain"
                  >
                    <ScaledViewportScreen
                      viewportRef={phoneViewportRef}
                      viewportClassName="relative w-full aspect-[390/844] overflow-hidden bg-porcelain"
                      targetWidth={390}
                      targetHeight={844}
                      scale={phoneScale}
                      iframeSrc={phoneIframeSrc}
                      iframeLoaded={phoneLoaded}
                      iframeFailed={phoneFailed}
                      onLoad={() => setPhoneLoaded(true)}
                      onError={() => setPhoneFailed(true)}
                      title={`${brandName} Mobile Live Website Preview`}
                      fallback={mobileFallback}
                    />
                  </div>

                  <Image
                    src="/icons-3d/iphone-frame.webp"
                    alt=""
                    aria-hidden="true"
                    width={520}
                    height={924}
                    sizes="160px"
                    priority
                    draggable={false}
                    onError={() => setPhoneFrameFailed(true)}
                    className="pointer-events-none relative z-20 h-full w-full object-contain select-none"
                  />
                </div>
              ) : (
                <div className="rounded-[24px] border-[4px] border-[#1E2E4A]/90 bg-ceramic shadow-ceramicLg overflow-hidden">
                  <div className="flex justify-center pt-2 pb-1 bg-ceramic">
                    <span className="h-2 w-9 rounded-full bg-[#1E2E4A]" />
                  </div>
                  <ScaledViewportScreen
                    viewportRef={phoneViewportRef}
                    viewportClassName="relative aspect-[390/844] w-full overflow-hidden bg-porcelain rounded-b-[20px]"
                    targetWidth={390}
                    targetHeight={844}
                    scale={phoneScale}
                    iframeSrc={phoneIframeSrc}
                    iframeLoaded={phoneLoaded}
                    iframeFailed={phoneFailed}
                    onLoad={() => setPhoneLoaded(true)}
                    onError={() => setPhoneFailed(true)}
                    title={`${brandName} Mobile Live Website Preview`}
                    fallback={mobileFallback}
                  />
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
