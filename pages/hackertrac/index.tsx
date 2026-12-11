import { useState, type FormEvent } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Contact,
  ExternalLink,
  Globe,
  Inbox,
  LayoutDashboard,
  Layers,
  Lock,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import BrandLogo, { BrandWordmark } from "@/components/BrandLogo";
import OverviewTab from "@/components/admin/OverviewTab";
import LayoutNavTab from "@/components/admin/LayoutNavTab";
import HeroCopyTab from "@/components/admin/HeroCopyTab";
import WebsitesTab from "@/components/admin/WebsitesTab";
import ApksTab from "@/components/admin/ApksTab";
import ServicesQuoteTab from "@/components/admin/ServicesQuoteTab";
import MainpuriAboutTab from "@/components/admin/MainpuriAboutTab";
import FooterContactTab from "@/components/admin/FooterContactTab";
import SeoLegalTab from "@/components/admin/SeoLegalTab";
import InboxReviewsTab from "@/components/admin/InboxReviewsTab";
import type { AdminTabKey, ConfirmDeleteFn, NotifyFn } from "@/components/admin/adminTypes";
import { getServerAdminSession } from "@/lib/adminAuth";
import { getPublicSiteData } from "@/lib/publicData";
import type { SiteSettingsBundle } from "@/lib/types";

interface HackertracProps {
  initialAuthenticated: boolean;
  initialAdminEmail: string;
  initialSettings: SiteSettingsBundle;
}

const ADMIN_TABS: Array<{
  key: AdminTabKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "layout_nav", label: "Layout & Nav", icon: SlidersHorizontal },
    { key: "hero_copy", label: "Hero & Copy", icon: Sparkles },
    { key: "websites", label: "Websites", icon: Globe },
    { key: "apks", label: "APK Vault", icon: Smartphone },
    { key: "services_quote", label: "Services & Quote", icon: Layers },
    { key: "mainpuri_about", label: "Mainpuri & About", icon: MapPin },
    { key: "footer_contact", label: "Footer & Contact", icon: Contact },
    { key: "seo_legal", label: "SEO & Security", icon: ShieldCheck },
    { key: "inbox_reviews", label: "Inbox & Reviews", icon: Inbox },
  ];

export default function HackertracConsolePage({
  initialAuthenticated,
  initialAdminEmail,
  initialSettings,
}: HackertracProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);
  const [settings, setSettings] = useState<SiteSettingsBundle>(initialSettings);
  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loginEmail, setLoginEmail] = useState(initialAdminEmail || "");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    id: number;
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const notify: NotifyFn = (type, message) => {
    const id = Date.now();
    setToast({ id, type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  };

  const confirmDelete: ConfirmDeleteFn = (title, description, onConfirm) => {
    setConfirmState({ title, description, onConfirm });
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Invalid credentials.");
      } else {
        setAuthenticated(true);
        setAdminEmail(json.user?.email || loginEmail.trim());
        setLoginPassword("");

        const settingsRes = await fetch("/api/admin/settings");
        if (settingsRes.ok) {
          const settingsJson = await settingsRes.json();
          if (settingsJson.settings) {
            setSettings(settingsJson.settings);
          }
        }
        notify("success", "Signed in to HackerTrac 10-Tab Console.");
      }
    } catch {
      setLoginError("Network error authenticating.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setActiveTab("overview");
  };

  const executeConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm();
      setConfirmState(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div className="min-h-screen text-ink">
      <Head>
        <title>HackerTrac Studio Console | {settings.profile.brandName}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {!authenticated ? (
        <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12 ac-grid-hairline">
          <div className="ac-glass w-full max-w-md p-7 sm:p-9 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={36} />
                <BrandWordmark brandName={settings.profile.brandName} className="text-lg" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-royal-soft px-3 py-1 text-[11px] font-bold text-royal">
                <Lock className="h-3 w-3" />
                Supabase Auth
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl font-extrabold text-navy">
                HackerTrac Studio Sign-In
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-ink">
                Full control over layout ordering, navbar links, Mainpuri SEO, websites, APKs, and inbox.
              </p>
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl border border-crimsonTag/25 bg-crimsonTag-soft p-3 text-xs font-medium text-crimsonTag">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Admin Email *
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@anshucore.in"
                  className="ac-input text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="ac-input text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="ac-btn-primary w-full justify-center text-sm disabled:opacity-60"
              >
                {loginLoading ? "Verifying Session..." : "Sign In"}
              </button>
            </form>

            <div className="border-t border-hairline pt-4 flex items-center justify-between text-xs">
              <Link href="/" className="font-semibold text-steel hover:text-royal">
                &larr; Return to Live Site
              </Link>
              <span className="text-steel">HttpOnly Cookie Session</span>
            </div>
          </div>
        </main>
      ) : (
        <div className="flex min-h-screen flex-col">
          {/* Header */}
          <header className="sticky top-0 z-30 border-b ac-frosted-bar">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open Console Sidebar"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-2.5">
                  <BrandLogo size={32} />
                  <div>
                    <p className="font-display text-sm sm:text-base font-extrabold text-navy leading-none">
                      HackerTrac Console
                    </p>
                    <p className="text-[11px] text-steel truncate max-w-[180px] sm:max-w-none">
                      {adminEmail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ac-btn-secondary px-3.5 py-2 text-xs min-h-[38px]"
                >
                  View Live Site
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline bg-crimsonTag-soft px-3.5 py-2 text-xs font-semibold text-crimsonTag hover:bg-crimsonTag hover:text-paper transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </header>

          {/* Body */}
          <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:py-8">
            <aside className="hidden lg:block w-64 shrink-0">
              <nav
                aria-label="Console Sections"
                className="sticky top-24 ac-glass p-3 space-y-1"
              >
                {ADMIN_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${active
                          ? "bg-royal text-paper shadow-blueGlow"
                          : "text-navy hover:bg-mist"
                        }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            <AnimatePresence>
              {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 bg-navy/25 backdrop-blur-xs"
                  />
                  <motion.aside
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "spring", stiffness: 340, damping: 34 }}
                    className="fixed inset-y-0 left-0 w-72 border-r border-hairline bg-ceramic/95 p-5 backdrop-blur-xl shadow-ceramicLg overflow-y-auto"
                  >
                    <div className="flex items-center justify-between pb-4 border-b border-hairline">
                      <span className="font-display text-base font-extrabold text-navy">
                        Console Tabs
                      </span>
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-full border border-hairline bg-porcelain p-1.5 text-navy"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <nav className="mt-4 space-y-1">
                      {ADMIN_TABS.map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => {
                              setActiveTab(tab.key);
                              setMobileMenuOpen(false);
                            }}
                            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${active
                                ? "bg-royal text-paper"
                                : "text-navy hover:bg-mist"
                              }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </motion.aside>
                </div>
              )}
            </AnimatePresence>

            <main className="min-w-0 flex-1">
              {activeTab === "overview" && (
                <OverviewTab onNavigateTab={setActiveTab} notify={notify} />
              )}

              {activeTab === "layout_nav" && (
                <LayoutNavTab
                  initialLayout={settings.layout_config}
                  initialNavigation={settings.navigation}
                  onLayoutSaved={(layout_config) =>
                    setSettings((prev) => ({ ...prev, layout_config }))
                  }
                  onNavigationSaved={(navigation) =>
                    setSettings((prev) => ({ ...prev, navigation }))
                  }
                  notify={notify}
                />
              )}

              {activeTab === "hero_copy" && (
                <HeroCopyTab
                  initialValue={settings.hero}
                  onSaved={(hero) => setSettings((prev) => ({ ...prev, hero }))}
                  notify={notify}
                />
              )}

              {activeTab === "websites" && (
                <WebsitesTab notify={notify} onConfirmDelete={confirmDelete} />
              )}

              {activeTab === "apks" && (
                <ApksTab
                  categories={settings.apk_categories.categories}
                  onCategoriesSaved={(categories) =>
                    setSettings((prev) => ({
                      ...prev,
                      apk_categories: { categories },
                    }))
                  }
                  notify={notify}
                  onConfirmDelete={confirmDelete}
                />
              )}

              {activeTab === "services_quote" && (
                <ServicesQuoteTab
                  initialServices={settings.services}
                  initialQuoteBuilder={settings.quote_builder}
                  onServicesSaved={(services) =>
                    setSettings((prev) => ({ ...prev, services }))
                  }
                  onQuoteBuilderSaved={(quote_builder) =>
                    setSettings((prev) => ({ ...prev, quote_builder }))
                  }
                  notify={notify}
                />
              )}

              {activeTab === "mainpuri_about" && (
                <MainpuriAboutTab
                  initialMainpuri={settings.mainpuri_seo}
                  initialAbout={settings.about}
                  onMainpuriSaved={(mainpuri_seo) =>
                    setSettings((prev) => ({ ...prev, mainpuri_seo }))
                  }
                  onAboutSaved={(about) => setSettings((prev) => ({ ...prev, about }))}
                  notify={notify}
                />
              )}

              {activeTab === "footer_contact" && (
                <FooterContactTab
                  initialValue={settings.profile}
                  onSaved={(profile) => setSettings((prev) => ({ ...prev, profile }))}
                  notify={notify}
                />
              )}

              {activeTab === "seo_legal" && (
                <SeoLegalTab
                  initialValue={settings.seo_legal}
                  onSaved={(seo_legal) => setSettings((prev) => ({ ...prev, seo_legal }))}
                  notify={notify}
                />
              )}

              {activeTab === "inbox_reviews" && (
                <InboxReviewsTab notify={notify} onConfirmDelete={confirmDelete} />
              )}
            </main>
          </div>
        </div>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-semibold shadow-ceramicLg ${toast.type === "success"
                ? "border-emeraldTag/25 bg-emeraldTag-soft text-emeraldTag"
                : "border-crimsonTag/25 bg-crimsonTag-soft text-crimsonTag"
              }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm Delete Modal */}
      <AnimatePresence>
        {confirmState && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !confirmBusy && setConfirmState(null)}
              className="fixed inset-0 bg-navy/25 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              role="dialog"
              aria-modal="true"
              className="ac-glass relative z-10 w-full max-w-md bg-ceramic/95 p-6 space-y-4 shadow-ceramicLg"
            >
              <div className="flex items-start gap-3">
                <span className="rounded-full bg-crimsonTag-soft p-2.5 text-crimsonTag shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-navy">
                    {confirmState.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink">
                    {confirmState.description}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={() => setConfirmState(null)}
                  className="ac-btn-secondary px-4 py-2 text-xs min-h-[38px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={executeConfirm}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-crimsonTag px-4 py-2 text-xs font-semibold text-paper hover:opacity-90 disabled:opacity-60"
                >
                  {confirmBusy ? "Deleting..." : "Confirm Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps<HackertracProps> = async ({
  req,
  res,
}) => {
  const [session, publicData] = await Promise.all([
    getServerAdminSession(req, res),
    getPublicSiteData(),
  ]);

  return {
    props: {
      initialAuthenticated: Boolean(session),
      initialAdminEmail: session?.user.email || "",
      initialSettings: publicData.settings,
    },
  };
};
