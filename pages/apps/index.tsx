import { useMemo, useState } from "react";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { motion } from "framer-motion";
import { ArrowUpRight, Download, Search, Smartphone, Star } from "lucide-react";
import Layout from "@/components/Layout";
import AppCard from "@/components/AppCard";
import AppIcon from "@/components/AppIcon";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface AppsVaultPageProps {
  data: PublicSitePayload;
}

export default function AppsVaultPage({ data }: AppsVaultPageProps) {
  const { settings, apks } = data;
  const { apk_categories, hero, navigation, profile, seo_legal } = settings;

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const fromSettings = apk_categories.categories || [];
    const fromApks = apks.map((a) => a.category).filter(Boolean);
    return ["All", ...Array.from(new Set([...fromSettings, ...fromApks]))];
  }, [apk_categories.categories, apks]);

  const featuredApk = useMemo(
    () => apks.find((a) => a.is_featured) || apks[0] || null,
    [apks]
  );

  const filteredApks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apks.filter((app) => {
      const catMatch =
        selectedCategory === "All" || app.category === selectedCategory;
      const searchMatch =
        !q ||
        app.name.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [apks, selectedCategory, query]);

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: hero.apksTitle || "Official Android APK Vault",
        description:
          hero.apksSubtitle ||
          "Clean direct Android application builds by AnshuCore.",
        path: "/apps",
      }}
    >
      <section className="py-14 sm:py-18">
        <div className="site-container space-y-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag">
              <Smartphone className="h-3.5 w-3.5" />
              {hero.apksEyebrow || "Verified Direct Builds"}
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
              {hero.apksTitle || "Official Android APK Vault"}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink">
              {hero.apksSubtitle}
            </p>
          </div>

          {featuredApk && (
            <div className="ac-glass p-6 sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4 sm:gap-5">
                  <AppIcon
                    name={featuredApk.name}
                    iconUrl={featuredApk.icon_url}
                    category={featuredApk.category}
                    size="lg"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-crimsonTag-soft px-2.5 py-0.5 text-[11px] font-bold text-crimsonTag">
                        Spotlight Build
                      </span>
                      <span className="rounded-full border border-hairline bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                        {featuredApk.category}
                      </span>
                      {typeof featuredApk.rating === "number" &&
                        featuredApk.rating > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emeraldTag-soft px-2.5 py-0.5 text-[11px] font-bold text-emeraldTag">
                            <Star className="h-3 w-3 fill-emeraldTag text-emeraldTag" />
                            {featuredApk.rating.toFixed(1)}
                          </span>
                        )}
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-extrabold text-navy">
                      {featuredApk.name}
                    </h2>
                    <p className="mt-1 max-w-xl text-sm text-ink">
                      {featuredApk.tagline}
                    </p>
                    <p className="mt-2 text-xs font-medium text-steel">
                      v{featuredApk.version} &middot; {featuredApk.size_formatted} &middot;{" "}
                      {featuredApk.min_android} &middot;{" "}
                      {featuredApk.download_count.toLocaleString()} installs
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href={`/api/download/${featuredApk.slug}`}
                    className="ac-btn-primary"
                  >
                    <Download className="h-4 w-4" />
                    {hero.downloadApkLabel || "Download APK"}
                  </a>
                  <Link
                    href={`/apps/${featuredApk.slug}`}
                    className="ac-btn-secondary"
                  >
                    {hero.detailsLabel || "Details"}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="pb-18">
        <div className="site-container space-y-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search APKs by name or category..."
                aria-label="Search APK Vault"
                className="ac-input pl-10 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative rounded-full border px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? "border-royal text-paper"
                        : "border-hairline bg-ceramic text-navy hover:border-royal/40"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="apkVaultCatPill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-royal"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredApks.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredApks.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  downloadLabel={hero.downloadApkLabel}
                  detailsLabel={hero.detailsLabel}
                />
              ))}
            </div>
          ) : (
            <div className="ac-glass p-10 text-center space-y-3">
              <p className="font-display text-xl font-bold text-navy">
                {apks.length === 0
                  ? "No Android APKs are published in the Vault yet."
                  : "No APKs matched your filter criteria."}
              </p>
              {apks.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("All");
                  }}
                  className="ac-btn-secondary text-xs"
                >
                  Reset Search &amp; Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<AppsVaultPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
