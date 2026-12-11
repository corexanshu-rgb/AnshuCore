import { useMemo, useState } from "react";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { motion } from "framer-motion";
import { ArrowRight, Globe } from "lucide-react";
import Layout from "@/components/Layout";
import WebsiteShowcaseCard from "@/components/WebsiteShowcaseCard";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface ProjectsPageProps {
  data: PublicSitePayload;
}

export default function ProjectsPage({ data }: ProjectsPageProps) {
  const { settings, projects } = data;
  const { hero, navigation, profile, seo_legal } = settings;

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [projects]);

  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: hero.websitesTitle || "Websites & Web Platforms",
        description:
          hero.websitesSubtitle ||
          "Production websites and full-stack software built by AnshuCore.",
        path: "/projects",
      }}
    >
      <section className="py-14 sm:py-18">
        <div className="site-container">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-soft px-3 py-1 text-xs font-bold text-royal">
            <Globe className="h-3.5 w-3.5" />
            {hero.websitesEyebrow || "Production Gallery"}
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            {hero.websitesTitle || "Websites & Platforms"}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink">
            {hero.websitesSubtitle}
          </p>

          {categories.length > 1 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? "border-royal text-paper"
                        : "border-hairline bg-ceramic text-navy hover:border-royal/40"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="projectsFilterPill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-royal"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="pb-18">
        <div className="site-container">
          {filteredProjects.length > 0 ? (
            <div
              className={`grid grid-cols-1 gap-7 ${
                filteredProjects.length === 1
                  ? "max-w-3xl"
                  : filteredProjects.length === 2
                    ? "lg:grid-cols-2"
                    : "md:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {filteredProjects.map((project, idx) => (
                <WebsiteShowcaseCard
                  key={project.id}
                  project={project}
                  index={idx}
                  visitLabel={hero.visitLiveLabel}
                  buildSimilarLabel={hero.buildSimilarLabel}
                />
              ))}
            </div>
          ) : (
            <div className="ac-glass p-10 text-center space-y-3">
              <p className="font-display text-xl font-bold text-navy">
                No websites published here yet.
              </p>
              <p className="text-sm text-ink">
                {projects.length > 0
                  ? "No websites matched this category filter."
                  : "Published web projects added via /hackertrac appear here automatically."}
              </p>
              {projects.length > 0 && activeCategory !== "All" && (
                <button
                  type="button"
                  onClick={() => setActiveCategory("All")}
                  className="ac-btn-secondary text-xs"
                >
                  Show All Websites
                </button>
              )}
            </div>
          )}

          <div className="mt-14 ac-glass flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-navy">
                Ready to build a custom website or web platform?
              </h2>
              <p className="mt-1.5 text-sm text-ink">
                Share your goals and get a transparent scope &amp; launch plan.
              </p>
            </div>
            <Link href="/contact" className="ac-btn-primary shrink-0">
              Start a Project
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<ProjectsPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
