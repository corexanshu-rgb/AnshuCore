import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  FileText,
  LifeBuoy,
  Mail,
  Menu,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import BrandLogo, { BrandWordmark } from "@/components/BrandLogo";
import { getStudioIcon } from "@/lib/iconRegistry";
import type { NavigationSettings, ProfileSettings } from "@/lib/types";

interface NavbarProps {
  profile: ProfileSettings;
  navigation: NavigationSettings;
}

export default function Navbar({ profile, navigation }: NavbarProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sortedLinks = useMemo(
    () =>
      [...(navigation.links || [])]
        .filter((l) => l.enabled)
        .sort((a, b) => a.order - b.order),
    [navigation.links]
  );

  const desktopLinks = useMemo(
    () => sortedLinks.filter((l) => l.showInDesktopNav !== false),
    [sortedLinks]
  );

  const mobileDockLinks = useMemo(() => {
    const explicit = sortedLinks.filter((l) => l.showInMobileDock);
    return (explicit.length > 0 ? explicit : sortedLinks).slice(0, 5);
  }, [sortedLinks]);

  const isRouteActive = (href: string) => {
    if (href === "/") return router.pathname === "/";
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    const close = () => setDrawerOpen(false);
    router.events.on("routeChangeComplete", close);
    return () => router.events.off("routeChangeComplete", close);
  }, [router.events]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <>
      {/* Desktop Floating Translucent Glass Navbar */}
      <header className="sticky top-0 z-40 hidden md:block pt-4 px-4 sm:px-6 pointer-events-none">
        <div className="max-w-6xl mx-auto rounded-2xl ac-nav-floating px-6 py-3 flex items-center justify-between gap-6 pointer-events-auto">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <BrandLogo size={34} />
            <BrandWordmark brandName={profile.brandName} className="text-[17px]" />
          </Link>

          <nav aria-label="Primary Navigation" className="flex items-center gap-1.5">
            {desktopLinks.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.id || item.href}
                  href={item.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active ? "text-navy font-semibold" : "text-ink hover:text-navy"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktopNavPill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-full border border-hairline bg-ceramic shadow-ceramic"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {navigation.ctaLabel && (
            <Link
              href={navigation.ctaHref || "/contact"}
              className="inline-flex items-center justify-center rounded-full bg-royal px-5 py-2 text-sm font-semibold text-paper shadow-blueGlow hover:bg-royal-hover transition shrink-0"
            >
              {navigation.ctaLabel}
            </Link>
          )}
        </div>
      </header>

      {/* Mobile Compact Floating Top Bar */}
      <header className="sticky top-0 z-40 md:hidden px-3 pt-2.5 pointer-events-none">
        <div className="ac-nav-floating rounded-2xl flex h-14 items-center justify-between px-4 pointer-events-auto">
          <Link href="/" className="flex items-center gap-2">
            <BrandLogo size={30} />
            <BrandWordmark brandName={profile.brandName} className="text-base" />
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Studio Drawer Menu"
            aria-expanded={drawerOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy shadow-ceramic"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Liquid-Glass Slide-Over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-navy/20 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              aria-label="Mobile Studio Menu"
              className="fixed inset-y-0 right-0 flex w-full max-w-[320px] flex-col justify-between border-l border-hairline bg-ceramic/95 p-6 backdrop-blur-md shadow-ceramicLg overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-hairline pb-4">
                  <div className="flex items-center gap-2.5">
                    <BrandLogo size={30} />
                    <BrandWordmark brandName={profile.brandName} className="text-base" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close Menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-porcelain text-navy"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-steel">
                    Navigation
                  </p>
                  {sortedLinks.map((link) => {
                    const Icon = getStudioIcon(link.icon);
                    return (
                      <Link
                        key={link.id || link.href}
                        href={link.href}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy hover:bg-mist transition"
                      >
                        <Icon className="h-4 w-4 text-royal" />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="space-y-1.5 border-t border-hairline pt-4">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-steel">
                    Help &amp; Policies
                  </p>
                  <Link
                    href="/support"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy hover:bg-mist transition"
                  >
                    <LifeBuoy className="h-4 w-4 text-royal" />
                    Support Center &amp; FAQs
                  </Link>
                  <Link
                    href="/privacy"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy hover:bg-mist transition"
                  >
                    <ShieldCheck className="h-4 w-4 text-emeraldTag" />
                    Privacy Policy
                  </Link>
                  <Link
                    href="/terms"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy hover:bg-mist transition"
                  >
                    <FileText className="h-4 w-4 text-roseTag" />
                    Terms of Service
                  </Link>
                </div>

                <div className="rounded-2xl border border-hairline bg-porcelain p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-steel">
                    Direct Contact
                  </p>
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex items-center gap-2 text-xs font-medium text-navy hover:text-royal break-all"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-royal" />
                      {profile.email}
                    </a>
                  )}
                  {profile.phone && (
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                      className="flex items-center gap-2 text-xs font-medium text-navy hover:text-royal"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-emeraldTag" />
                      {profile.phone}
                    </a>
                  )}
                  {profile.workingHours && (
                    <p className="flex items-center gap-2 text-xs text-steel">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {profile.workingHours}
                    </p>
                  )}
                </div>
              </div>

              {navigation.ctaLabel && (
                <div className="pt-5 border-t border-hairline mt-6">
                  <Link
                    href={navigation.ctaHref || "/contact"}
                    className="ac-btn-primary w-full justify-center"
                  >
                    {navigation.ctaLabel}
                  </Link>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Fixed Thumb-Friendly Liquid-Glass Mobile Bottom Navigation Bar */}
      {mobileDockLinks.length > 0 && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="fixed bottom-0 inset-x-0 z-50 md:hidden border-t ac-frosted-bar pb-[env(safe-area-inset-bottom)]"
        >
          <div
            style={{
              gridTemplateColumns: `repeat(${mobileDockLinks.length}, minmax(0, 1fr))`,
            }}
            className="grid px-1.5 py-1.5"
          >
            {mobileDockLinks.map((item) => {
              const Icon = getStudioIcon(item.icon);
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.id || item.href}
                  href={item.href}
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-colors ${
                    active ? "text-royal" : "text-steel hover:text-navy"
                  }`}
                >
                  {active && (
                    <>
                      <motion.span
                        layoutId="mobileDockTopBar"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute -top-1.5 inset-x-3 h-[3px] rounded-full bg-royal"
                      />
                      <motion.span
                        layoutId="mobileDockPill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-x-1 inset-y-0.5 rounded-xl border border-hairline bg-mist"
                      />
                    </>
                  )}
                  <Icon
                    className="relative z-10 h-[18px] w-[18px]"
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  <span className="relative z-10 text-[10px] font-semibold leading-tight truncate max-w-full px-0.5">
                    {item.mobileLabel || item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
